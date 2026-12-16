// Build-time only. Collect the same public metadata as the server without
// starting a transport, invoking handlers or loading anyone's MCP settings.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildTopics } from './topics.mjs';

export const standardEnv = {
  VRCHAT_MCP_COOKIE_STORE: 'memory',
  VRCHAT_MCP_PIPELINE_ENABLED: 'false',
};

export const readOnlyEnv = {
  ...standardEnv,
  VRCHAT_MCP_ALLOW_WRITES: 'false',
  VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'true',
};

function setConfig(settings) {
  for (const key of Object.keys(process.env)) {
    if (key.toUpperCase().startsWith('VRCHAT_MCP_')) delete process.env[key];
  }
  Object.assign(process.env, settings);
}

function checkSetup(config, allowWrites) {
  assert.equal(config.spec.url, 'bundled');
  assert.equal(config.auth.cookieStore, 'memory', 'Setup must keep session cookies in memory');
  assert.equal(config.pipeline.enabled, false, 'Setup must disable live updates');
  assert.equal(config.rawTools.enabled, false, 'Raw API access must be opt-in');
  assert.equal(config.writes.allow, allowWrites, 'Unexpected write setting');
  assert.equal(config.generatedWriteTools.enabled, allowWrites, 'Unexpected generated write tools');
}

async function collectTools(register) {
  const tools = new Map();
  await register({
    registerTool(name, { description, annotations }) {
      assert(name?.trim(), 'Missing MCP tool name');
      assert(!tools.has(name), 'Duplicate MCP tool: ' + name);
      assert(description?.trim(), 'Missing description for ' + name);
      const readOnlyHint = annotations?.readOnlyHint;
      assert.equal(typeof readOnlyHint, 'boolean', 'Missing read-only hint for ' + name);
      tools.set(name, { name, description: description.trim(), readOnlyHint });
    },
  });
  return tools;
}

export async function readCatalog(releaseDir) {
  const root = releaseDir
    ? pathToFileURL(resolve(releaseDir, 'dist/src') + '/')
    : new URL('../src/', import.meta.url);
  const load = (file) => import(new URL(file + (releaseDir ? '.js' : '.ts'), root));
  if (!releaseDir) await import('tsx/esm');

  const previous = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => key.toUpperCase().startsWith('VRCHAT_MCP_'))
  );
  try {
    setConfig(standardEnv);
    const { registerAllTools } = await load('tools/registerAllTools');
    const { registerSystemReadTools } = await load('tools/read/system');
    const { listGeneratedOperations } = await load('core/generatedOperations');
    const { getSpecIndex } = await load('core/spec');
    const { getConfig } = await load('config/index');
    checkSetup(getConfig(), true);
    const tools = await collectTools(registerAllTools);
    const system = [...(await collectTools(registerSystemReadTools)).keys()];
    const { raw, operations } = await getSpecIndex();
    const result = await listGeneratedOperations({ view: 'all', limit: operations.size });
    assert(!result.truncated && result.total === operations.size, 'Incomplete operation catalog');

    // The discovery API determines availability, replacements and routing.
    // The bundled specification supplies category tags and attribution.
    const entries = result.operations.map((op) => {
      const source = raw.paths?.[op.path]?.[op.method.toLowerCase()];
      assert(source, 'Missing bundled API entry for ' + op.operationId);
      return { ...op, tag: source.tags?.[0] };
    });
    assert(Array.isArray(raw.tags), 'Missing bundled API categories');
    const { contact, version, license } = raw.info;
    assert(contact?.name && version && license?.name, 'Missing API specification credit');
    const notice = releaseDir
      ? resolve(releaseDir, 'src/generated/LICENSE.vrchatapi')
      : new URL('../src/generated/LICENSE.vrchatapi', import.meta.url);
    const source = {
      author: contact.name,
      version,
      license: license.name,
      notice: (await readFile(notice, 'utf8')).replaceAll('\r\n', '\n'),
    };
    setConfig(readOnlyEnv);
    checkSetup(getConfig(), false);
    const readOnly = await collectTools(registerAllTools);
    const hidden = [...tools.keys()].filter((name) => !readOnly.has(name));
    assert(
      hidden.length > 0 && readOnly.size + hidden.length === tools.size,
      'Unexpected read-only tool list'
    );

    setConfig({ ...standardEnv, VRCHAT_MCP_ENABLE_RAW_CALL: 'true' });
    const withRaw = await collectTools(registerAllTools);
    const optional = [...withRaw.values()].filter(({ name }) => !tools.has(name));
    assert(optional.length > 0, 'Missing optional raw tools');
    return {
      source,
      tools: [...tools.values()],
      system,
      operations: entries,
      tags: raw.tags,
      hidden,
      optional,
    };
  } finally {
    setConfig(previous);
  }
}

// Compare the published content and registered read-only hints, including tool order.
// Changes to API notes and blocked operation reasons don't affect publication.
export function displayCatalog(catalog) {
  const { topics, ...details } = buildTopics(catalog);
  return { source: catalog.source, sections: [...topics], ...details };
}

export async function verifyRelease(directory, manifest, expected) {
  assert(directory?.trim(), 'Missing release directory');
  const pkg = JSON.parse(await readFile(resolve(directory, 'package.json'), 'utf8'));
  assert.equal(pkg.name, manifest.name);
  assert.equal(pkg.version, manifest.version);
  assert.equal(
    pkg.engines?.node,
    manifest.engines.node,
    'Node.js requirement differs from the release'
  );
  assert.deepEqual(
    displayCatalog(await readCatalog(directory)),
    expected,
    'Website catalog differs from ' + pkg.name + '@' + pkg.version
  );
}
