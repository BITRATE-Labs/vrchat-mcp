import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import pkg from '../package.json' with { type: 'json' };

// Unpack only the npm artifact. It resolves dependencies from this checkout's
// locked install. Every VRChat request goes to this loopback fixture.
const root = resolve('.');
const scratch = await mkdtemp(join(root, '.tmp-packed-'));
const calls = [];
const fixture = createServer((request, response) => {
  calls.push(request.method + ' ' + request.url);
  response.setHeader('content-type', 'application/json');
  if (request.method === 'POST' && request.url === '/instances') {
    response.end(
      JSON.stringify({
        id: 'wrld_test:123',
        instanceId: '123',
        worldId: 'wrld_test',
        dominantLanguage: null,
      })
    );
  } else {
    response.writeHead(404).end('{}');
  }
});
const client = new Client({ name: 'package-check', version: '1' });

async function call(name, args = {}) {
  const result = await client.callTool({ name, arguments: args });
  assert(!result.isError, JSON.stringify(result.content));
  return result.structuredContent;
}

try {
  const [pack] = JSON.parse(
    execFileSync(
      process.execPath,
      [
        process.env.npm_execpath,
        'pack',
        '--ignore-scripts',
        '--json',
        '--pack-destination',
        scratch,
      ],
      { encoding: 'utf8' }
    )
  );
  assert.equal(pack.version, pkg.version);
  const files = new Set(pack.files.map((file) => file.path));
  for (const file of [
    'dist/src/generated/vrchat-openapi.json',
    'dist/src/config/defaults.json',
    'src/generated/LICENSE.vrchatapi',
    'docs/usage.md',
    'server.json',
    pkg.bin['vrchat-mcp'],
  ])
    assert(files.has(file), 'Missing from npm package: ' + file);
  execFileSync('tar', ['-xzf', join(scratch, pack.filename), '-C', scratch]);
  const cwd = join(scratch, 'package');
  const registry = JSON.parse(await readFile(join(cwd, 'server.json'), 'utf8'));
  assert.equal(registry.version, pkg.version);
  assert.equal(registry.packages[0].version, pkg.version);

  fixture.listen(0, '127.0.0.1');
  await once(fixture, 'listening');
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [pkg.bin['vrchat-mcp']],
    cwd,
    env: {
      VRCHAT_MCP_API_BASE: 'http://127.0.0.1:' + fixture.address().port,
      VRCHAT_MCP_COOKIE_STORE: 'memory',
      VRCHAT_MCP_PIPELINE_ENABLED: 'false',
      VRCHAT_MCP_CACHE_ENABLED: 'false',
    },
  });
  await client.connect(transport);
  assert.equal(client.getServerVersion()?.version, pkg.version);
  assert.equal((await call('vrchat_auth_status')).loggedIn, false);
  const tools = (await client.listTools()).tools.map((t) => t.name);
  const catalog = await call('vrchat_operations', { view: 'all', limit: 500 });
  assert.equal(catalog.truncated, false);
  for (const op of catalog.operations) {
    if (op.curatedToolName) assert(tools.includes(op.curatedToolName), op.curatedToolName);
  }
  const docs = await readFile(join(cwd, 'docs/tools.md'), 'utf8');
  const named = [...docs.matchAll(/^### (\w+)$/gm)].map(([, name]) => name);
  assert(named.includes('vrchat_call'));
  const defaults = named.filter((name) => name !== 'vrchat_call');
  defaults.push('vrchat_read', 'vrchat_write', 'vrchat_delete');
  assert.deepEqual(defaults.sort(), [...tools].sort(), 'Document every default MCP tool');
  const documented = [...docs.matchAll(/^- `(\w+)` via `(\w+)` \(([A-Z]+) ([^)]+)\)/gm)].map(
    ([, id, tool, method, path]) => [id, tool, method, path]
  );
  const available = catalog.operations.filter((op) => op.generatedToolStatus === 'available');
  assert(available.length > 0);
  assert.deepEqual(
    documented.sort(),
    available.map((op) => [op.operationId, op.generatedToolName, op.method, op.path]).sort()
  );
  for (const operation of [
    'resetPassword',
    'getRecoveryCodes',
    'approveDeviceAuth',
    'createUserModeration',
  ]) {
    const op = catalog.operations.find((item) => item.operationId === operation);
    assert.equal(op?.generatedToolStatus, 'blocked_by_policy');
  }
  const spec = JSON.parse(
    await readFile(join(cwd, 'dist/src/generated/vrchat-openapi.json'), 'utf8')
  );
  for (const op of available) {
    const request = spec.paths[op.path][op.method.toLowerCase()].requestBody;
    if (request)
      assert(request.content['application/json'], 'Non-JSON request exposed: ' + op.operationId);
  }
  assert.deepEqual(calls, []);
  const created = await call('vrchat_instance_create', {
    worldId: 'wrld_test',
    type: 'public',
    region: 'us',
  });
  assert.equal(created.status, 'created');
  assert.equal(created.instance.instanceId, '123');
  assert.deepEqual(calls, ['POST /instances']);
  console.log(
    `Packed ${pack.id}: ${tools.length} tools, ${available.length} generated operations, one mock creation.`
  );
} finally {
  await client.close();
  fixture.close();
  if (dirname(scratch) === root) await rm(scratch, { recursive: true, force: true, maxRetries: 3 });
}
