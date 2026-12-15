import { deepStrictEqual } from 'node:assert';
import { execSync } from 'node:child_process';
import { promises as fs, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { crc32, deflateRawSync } from 'node:zlib';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

type PackageJson = {
  name: string;
  version: string;
  description: string;
  homepage?: string;
  repository?: { url?: string };
  license?: string;
  engines?: { node?: string };
};

type ZipEntry = {
  relativePath: string;
  fullPath: string;
  mode: number;
};

type ManifestTool = {
  name: string;
  description?: string;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const mcpbRoot = path.join(repoRoot, 'mcpb');
const buildRoot = path.join(mcpbRoot, 'build');
const stageRoot = path.join(buildRoot, 'vrchat-mcp');
const zipFileMode = 0o100644;
const zip16Limit = 0xffff;
const zip32Limit = 0xffffffff;

const entryPoint = 'server/dist/bin/cli.js';
const serverConfig = {
  type: 'node',
  entry_point: entryPoint,
  mcp_config: { command: 'node', args: [`\${__dirname}/${entryPoint}`], env: {} },
};

function dosDateTime(date: Date): { date: number; time: number } {
  const year = Math.max(date.getFullYear(), 1980);
  return {
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
  };
}

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await fs.readFile(filePath, 'utf8')) as T;
}

async function copyRequiredDirectory(source: string, target: string): Promise<void> {
  try {
    await fs.cp(source, target, { recursive: true });
  } catch (err) {
    if ((err as { code?: string }).code === 'ENOENT') {
      const relativeSource = path.relative(repoRoot, source) || source;
      throw new Error(
        `Required directory ${relativeSource} is missing. Run npm run build before building the MCPB bundle.`
      );
    }
    throw err;
  }
}

function checkNativeModules(root: string): Set<string> {
  // Resolve absolute paths so missing staged dependencies cannot fall back to the checkout.
  const load = createRequire(import.meta.url);
  const modules = path.join(root, 'node_modules');
  const Database = load(path.join(modules, 'better-sqlite3'));
  const db = new Database(':memory:');
  try {
    deepStrictEqual(db.prepare('SELECT 1 AS ok').get(), { ok: 1 });
  } finally {
    db.close();
  }
  load(path.join(modules, 'keytar'));
  const loaded = Object.keys(load.cache).filter((file) => file.endsWith('.node'));
  for (const name of ['better-sqlite3', 'keytar']) {
    const prefix = path.join(modules, name) + path.sep;
    if (!loaded.some((file) => file.startsWith(prefix))) {
      throw new Error(`No native binding loaded from the staged ${name} package.`);
    }
  }
  return new Set(loaded);
}

// Read the tools from the staged CLI itself. The SDK passes only basic OS variables and
// these explicit overrides to the child, so local credentials and tool filters stay out.
async function collectManifestTools(
  root: string,
  version: string,
  checkTime = false
): Promise<ManifestTool[]> {
  const client = new Client({ name: 'vrchat-mcp-bundle-check', version });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(root, entryPoint)],
    cwd: root,
    env: {
      VRCHAT_MCP_COOKIE_STORE: 'memory',
      VRCHAT_MCP_PIPELINE_ENABLED: 'false',
      ...(checkTime ? { VRCHAT_MCP_ALLOW_WRITES: 'false' } : {}),
    },
  });
  try {
    await client.connect(transport);
    if (client.getServerVersion()?.version !== version) {
      throw new Error('Staged server version mismatch. Run npm run build again.');
    }
    const tools: ManifestTool[] = [];
    let cursor: string | undefined;
    do {
      const page = await client.listTools({ cursor });
      tools.push(...page.tools.map(({ name, description }) => ({ name, description })));
      cursor = page.nextCursor;
    } while (cursor);
    for (const expected of ['vrchat_read', 'vrchat_write', 'vrchat_delete']) {
      if (!tools.some((tool) => tool.name === expected)) {
        throw new Error(`Missing ${expected}. Check the bundled OpenAPI specification.`);
      }
    }
    const status = await client.callTool({ name: 'vrchat_auth_status', arguments: {} });
    deepStrictEqual(status.structuredContent, { loggedIn: false }, 'Expected a signed-out server.');
    if (checkTime) {
      const result = await client.callTool({ name: 'vrchat_system_time', arguments: {} });
      const time = (result.structuredContent as { data?: unknown } | undefined)?.data;
      if (result.isError || typeof time !== 'string' || !Number.isFinite(Date.parse(time))) {
        throw new Error('Signed-out VRChat time check failed.');
      }
      console.error(`Signed-out VRChat time: ${time}`);
    }
    return tools.sort((a, b) => a.name.localeCompare(b.name));
  } finally {
    await client.close();
  }
}

async function listFiles(root: string, current = root): Promise<ZipEntry[]> {
  const entries: ZipEntry[] = [];
  const dirents = await fs.readdir(current, { withFileTypes: true });
  dirents.sort((a, b) => a.name.localeCompare(b.name));

  for (const dirent of dirents) {
    const fullPath = path.join(current, dirent.name);
    if (dirent.isDirectory()) {
      entries.push(...(await listFiles(root, fullPath)));
      continue;
    }
    if (!dirent.isFile()) continue;

    const relativePath = path.relative(root, fullPath).split(path.sep).join('/');
    entries.push({ relativePath, fullPath, mode: zipFileMode });
  }

  return entries;
}

async function writeZip(sourceDir: string, outputPath: string): Promise<void> {
  const bindings = checkNativeModules(sourceDir);
  // Native build logs can contain local paths. Ship only the bindings we just exercised,
  // excluding compiler output and prebuilt binaries for other platforms.
  const nativeBuild = /^node_modules\/(?:better-sqlite3|keytar)\/(?:build|prebuilds|deps|src)\//;
  const entries = (await listFiles(sourceDir)).filter(({ relativePath, fullPath }) => {
    // Cross-drive TypeScript builds can put absolute source paths in source maps.
    if (relativePath.startsWith('server/dist/') && relativePath.endsWith('.map')) return false;
    return !nativeBuild.test(relativePath) || bindings.has(fullPath);
  });
  if (entries.length > zip16Limit) {
    throw new Error(
      `Archive contains ${entries.length} entries, which exceeds the ZIP32 limit of ${zip16Limit}. ZIP64 support is required.`
    );
  }

  const centralDirectory: Buffer[] = [];
  let offset = 0;
  const now = dosDateTime(new Date());
  const output = await fs.open(outputPath, 'w');
  let completed = false;
  const pending: Buffer[] = [];
  let pendingBytes = 0;

  try {
    for (const entry of entries) {
      const name = Buffer.from(entry.relativePath, 'utf8');
      const data = await fs.readFile(entry.fullPath);
      if (name.length > zip16Limit) {
        throw new Error(`Archive entry path is too long for ZIP32: ${entry.relativePath}`);
      }
      if (data.length > zip32Limit || offset > zip32Limit) {
        throw new Error('Archive exceeds ZIP32 size limits. ZIP64 support is required.');
      }

      const crc = crc32(data);
      const compressed = deflateRawSync(data);
      const payload = compressed.length < data.length ? compressed : data;
      const method = payload === data ? 0 : 8;
      const local = Buffer.alloc(30);
      local.writeUInt32LE(0x04034b50, 0);
      local.writeUInt16LE(20, 4);
      local.writeUInt16LE(0, 6);
      local.writeUInt16LE(method, 8);
      local.writeUInt16LE(now.time, 10);
      local.writeUInt16LE(now.date, 12);
      local.writeUInt32LE(crc, 14);
      local.writeUInt32LE(payload.length, 18);
      local.writeUInt32LE(data.length, 22);
      local.writeUInt16LE(name.length, 26);
      local.writeUInt16LE(0, 28);

      pending.push(local, name, payload);
      pendingBytes += local.length + name.length + payload.length;
      if (pendingBytes >= 1024 * 1024) {
        await output.writeFile(Buffer.concat(pending, pendingBytes));
        pending.length = 0;
        pendingBytes = 0;
      }

      const central = Buffer.alloc(46);
      central.writeUInt32LE(0x02014b50, 0);
      central.writeUInt16LE(20, 4);
      central.writeUInt16LE(20, 6);
      central.writeUInt16LE(0, 8);
      central.writeUInt16LE(method, 10);
      central.writeUInt16LE(now.time, 12);
      central.writeUInt16LE(now.date, 14);
      central.writeUInt32LE(crc, 16);
      central.writeUInt32LE(payload.length, 20);
      central.writeUInt32LE(data.length, 24);
      central.writeUInt16LE(name.length, 28);
      central.writeUInt16LE(0, 30);
      central.writeUInt16LE(0, 32);
      central.writeUInt16LE(0, 34);
      central.writeUInt16LE(0, 36);
      central.writeUInt32LE(((entry.mode & 0xffff) << 16) >>> 0, 38);
      central.writeUInt32LE(offset, 42);
      centralDirectory.push(central, name);

      offset += local.length + name.length + payload.length;
    }

    const centralOffset = offset;
    const centralSize = centralDirectory.reduce((total, chunk) => total + chunk.length, 0);
    if (centralOffset > zip32Limit || centralSize > zip32Limit) {
      throw new Error('Archive exceeds ZIP32 central directory limits. ZIP64 support is required.');
    }

    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(0, 4);
    end.writeUInt16LE(0, 6);
    end.writeUInt16LE(entries.length, 8);
    end.writeUInt16LE(entries.length, 10);
    end.writeUInt32LE(centralSize, 12);
    end.writeUInt32LE(centralOffset, 16);
    end.writeUInt16LE(0, 20);

    await output.writeFile(Buffer.concat([...pending, ...centralDirectory, end]));
    completed = true;
  } finally {
    await output.close();
    if (!completed) {
      await fs.rm(outputPath, { force: true });
    }
  }
}

function repositoryUrl(pkg: PackageJson): string {
  return (
    pkg.repository?.url?.replace(/^git\+/, '').replace(/\.git$/, '') ??
    'https://github.com/BITRATE-Labs/vrchat-mcp'
  );
}

async function stageBundle(pkg: PackageJson): Promise<string> {
  await fs.rm(stageRoot, { recursive: true, force: true });
  await fs.mkdir(path.join(stageRoot, 'server'), { recursive: true });

  await copyRequiredDirectory(path.join(repoRoot, 'dist'), path.join(stageRoot, 'server', 'dist'));
  for (const relative of [
    'package.json',
    'package-lock.json',
    'README.md',
    'LICENSE',
    'docs/privacy.md',
    'docs/usage.md',
    'assets/logo.svg',
    'skills/vrchat-mcp/SKILL.md',
    'src/generated/LICENSE.vrchatapi',
  ]) {
    const target = path.join(stageRoot, relative);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.copyFile(path.join(repoRoot, relative), target);
  }
  await fs.access(path.join(stageRoot, 'server/dist/src/generated/vrchat-openapi.json'));
  execSync('npm ci --omit=dev --no-audit --no-fund', { cwd: stageRoot, stdio: 'inherit' });
  const tools = await collectManifestTools(stageRoot, pkg.version);

  const manifest = {
    manifest_version: '0.3',
    name: 'vrchat-mcp',
    display_name: 'VRChat MCP',
    version: pkg.version,
    description: pkg.description,
    long_description:
      'Unofficial local Model Context Protocol server for VRChat friends, worlds, groups, events, notifications, status, invites, avatars, and local VRCX history. Authentication stays on your machine.',
    author: {
      name: 'BASICBIT',
      email: 'basic@basicbit.net',
      url: 'https://github.com/BASIC-BIT',
    },
    repository: {
      type: 'git',
      url: repositoryUrl(pkg),
    },
    homepage: pkg.homepage ?? 'https://github.com/BITRATE-Labs/vrchat-mcp#readme',
    documentation: 'https://github.com/BITRATE-Labs/vrchat-mcp#readme',
    support: 'https://github.com/BITRATE-Labs/vrchat-mcp/issues',
    server: serverConfig,
    tools,
    keywords: ['vrchat', 'mcp', 'model-context-protocol', 'vrcx', 'gaming', 'social-vr'],
    license: pkg.license ?? 'MIT',
    privacy_policies: ['https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/docs/privacy.md'],
    compatibility: {
      platforms: [process.platform],
      runtimes: {
        node: pkg.engines?.node ?? '>=24.15.0',
      },
    },
  };

  await fs.writeFile(
    path.join(stageRoot, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`
  );
  return stageRoot;
}

async function verifyBundle(root: string, version: string, checkTime: boolean): Promise<void> {
  const manifest = await readJson<{
    version: string;
    server: typeof serverConfig;
    tools: ManifestTool[];
    compatibility: { platforms: string[] };
  }>(path.join(root, 'manifest.json'));
  deepStrictEqual(manifest.version, version);
  deepStrictEqual(manifest.server, serverConfig);
  deepStrictEqual(manifest.compatibility.platforms, [process.platform]);
  await fs.access(path.join(root, 'src/generated/LICENSE.vrchatapi'));
  await fs.access(path.join(root, 'docs/usage.md'));
  await fs.access(path.join(root, 'server/dist/src/generated/vrchat-openapi.json'));

  const bindings = checkNativeModules(root);
  const markers = [repoRoot, homedir(), root].flatMap((directory) => {
    const paths = new Set([
      directory,
      directory.replaceAll('\\', '/'),
      directory.replaceAll('\\', '\\\\'),
    ]);
    return [...paths].flatMap((value) => [Buffer.from(value), Buffer.from(value, 'utf16le')]);
  });
  for (const { relativePath, fullPath } of await listFiles(root)) {
    if (relativePath.endsWith('.node') && !bindings.has(fullPath)) {
      throw new Error(`Unexpected native binding in bundle: ${relativePath}`);
    }
    const bytes = readFileSync(fullPath);
    if (markers.some((marker) => bytes.includes(marker))) {
      throw new Error(`Local path found in bundle: ${relativePath}`);
    }
  }
  const tools = await collectManifestTools(root, version, checkTime);
  deepStrictEqual(manifest.tools, tools);
  console.error(
    `Verified MCPB ${version} on ${process.platform}-${process.arch} (${tools.length} tools).`
  );
}

async function main(): Promise<void> {
  const pkg = await readJson<PackageJson>(path.join(repoRoot, 'package.json'));
  const [mode, directory, option, ...extra] = process.argv.slice(2);
  if (mode !== undefined) {
    if (mode !== '--verify' || !directory || (option && option !== '--time') || extra.length) {
      throw new Error('Usage: node scripts/build-mcpb.ts [--verify <unpacked-directory> [--time]]');
    }
    return verifyBundle(await fs.realpath(directory), pkg.version, option === '--time');
  }
  const outputPath = path.join(
    mcpbRoot,
    `vrchat-mcp-${pkg.version}-${process.platform}-${process.arch}.mcpb`
  );

  const staged = await stageBundle(pkg);
  await writeZip(staged, outputPath);

  console.error(`MCPB bundle written to ${path.relative(repoRoot, outputPath)}`);
}

await main();
