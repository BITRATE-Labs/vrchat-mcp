import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { topics } from './topics.mjs';

const read = (file) => readFile(new URL('./dist/' + file, import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const pkg = manifest.name + '@' + manifest.version;
const home = 'https://bitrate-labs.github.io/vrchat-mcp/';
const standardEnv = {
  VRCHAT_MCP_COOKIE_STORE: 'memory',
  VRCHAT_MCP_PIPELINE_ENABLED: 'false',
};

test('the page offers standard and read-only instructions with and without JavaScript', async () => {
  const html = await read('index.html');
  assert(html.includes(`rel="canonical" href="${home}"`));
  assert.match(html, /Copy Agent Instructions/);
  assert.match(html, /Copy read-only version/);
  assert.match(html, /Just paste into your agent\./);
  assert.match(html, /<footer>[\s\S]*BASIC BIT LLC[\s\S]*<\/footer>/);
  assert.doesNotMatch(html, /<pre\b|<select\b|\{\{/);
  assert.doesNotMatch(html.split('</footer>')[0], /VRCHAT_MCP_/);
  for (const [prefix, embedded] of [
    ['', html.match(/<textarea[^>]*>\r?\n?([\s\S]*?)<\/textarea>/)?.[1]],
    ['read-only/', html.match(/<template id="read-only-text">([\s\S]*?)<\/template>/)?.[1]],
  ]) {
    const text = (await read(prefix + 'agent.txt')).trim();
    // WebKit can open local .txt files without a UTF-8 charset.
    assert.doesNotMatch(text, /[^\p{ASCII}]/u);
    assert(html.includes(`href="${prefix}agent.txt"`));
    assert(html.includes(`href="${prefix}llms.txt"`));
    assert.equal(embedded, text.replaceAll('&', '&amp;').replaceAll('<', '&lt;'));
    assert(text.includes(pkg));
    assert(text.includes(home + prefix + 'llms.txt'));
    assert(text.includes('vrchat_system_time'));
    assert(text.includes('Do not sign in'));
    if (prefix) assert.match(text, /Block VRChat writes/);
    else {
      assert.match(text.split('\n')[0], /can make changes in VRChat/);
      assert.doesNotMatch(text, /read-only|block VRChat writes/i);
    }
  }
});

test('each topic shows the tool names alongside the actions without a toggle', async () => {
  const html = await read('index.html');
  assert.match(html, /<a href="#tools">Tools<\/a>/);
  assert.match(html, /<section id="tools"/);
  assert.doesNotMatch(html, /Show tool names|type="checkbox"|With changes enabled/);
  assert.match(await read('site.css'), /\.names\s*\{\s*display: block/);
  assert.match(html, /<summary>Friends &amp; people<\/summary>/);
  assert.match(html, /<summary>Groups &amp; members<\/summary>/);
  assert.match(html, /<summary>How the MCP tools work<\/summary>/);
  assert.match(html, /<code>vrchat_read<\/code> → <code>getMutuals<\/code>/);
  assert.match(html, /<code>vrchat_write<\/code> → <code>acceptFriendRequest<\/code>/);
  assert.match(html, /<code>vrchat_delete<\/code> → <code>unfriend<\/code>/);
});

test('topics cover the catalog once and distinguish actions that require writes', async () => {
  const html = await read('index.html');
  const catalog = await readFile(new URL('../docs/tools.md', import.meta.url), 'utf8');
  const technical = html.split('<details class="technical">')[1].split('</details>')[0];
  const directory = html.split('<div class="topics">')[1].split('<details class="technical">')[0];
  const helpers = ['vrchat_operations', 'vrchat_operation_details', 'vrchat_call'];
  const routers = ['vrchat_read', 'vrchat_write', 'vrchat_delete'];
  for (const name of [...helpers, ...routers]) assert(technical.includes(`<code>${name}</code>`));
  const tools = [...catalog.matchAll(/^### (\w+)\r?\n(.+)$/gm)];
  const operations = [...catalog.matchAll(/^- `(\w+)` via `(\w+)` /gm)];
  assert(technical.includes(`lists ${tools.length - 1 + routers.length} tools`));
  assert(technical.includes(`${operations.length} more API operations`));

  // Sign-in and cache management work locally even in read-only mode.
  const local = ['vrchat_cache_invalidate', 'vrchat_auth_begin', 'vrchat_auth_logout'];
  const expected = [];
  for (const [, name, description] of tools) {
    if (!helpers.includes(name))
      expected.push([name, description.includes('(write') && !local.includes(name)]);
  }
  for (const [, id, router] of operations) expected.push([id, router !== 'vrchat_read']);
  const actual = [];
  const rows = [...directory.matchAll(/<li>[^<]+<span class="names">(.+?)<\/span><\/li>/g)];
  let row = 0;
  for (const { read, write = [] } of topics) {
    for (const actions of [read, write]) {
      for (const [label, ids] of actions) {
        const names = [...rows[row++][1].matchAll(/<code>(\w+)<\/code>/g)]
          .map(([, name]) => name)
          .filter((name) => !routers.includes(name));
        assert.deepEqual(names.sort(), ids.split(' ').sort(), label);
        for (const name of names) actual.push([name, actions === write]);
      }
    }
  }
  assert.equal(row, rows.length);
  assert.deepEqual(actual.sort(), expected.sort());
});

test('standard examples keep the default tools on both platforms', () =>
  checkExamples('', standardEnv));

test('read-only examples disable writes on both platforms', () =>
  checkExamples('read-only/', {
    ...standardEnv,
    VRCHAT_MCP_ALLOW_WRITES: 'false',
    VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'true',
  }));

async function checkExamples(prefix, expectedEnv) {
  const request = await read(prefix + 'agent.txt');
  const assignments = [...request.matchAll(/\b(VRCHAT_MCP_\w+)=(\w+)/g)];
  assert.deepEqual(
    Object.fromEntries(assignments.map(([, key, value]) => [key, value])),
    expectedEnv
  );
  assert(request.includes('npx -y ' + pkg));
  const index = await read(prefix + 'llms.txt');
  assert(index.includes(home + '#tools'));
  const ids = [...index.matchAll(/\((https:\/\/[^)]+\/examples\/([a-z-]+)\.md)\)/g)].map(
    ([, url, id]) => {
      assert.equal(url, home + prefix + 'examples/' + id + '.md');
      return id;
    }
  );
  assert.deepEqual(ids.sort(), [
    'claude-code',
    'claude-desktop',
    'codex',
    'copilot',
    'cursor',
    'gemini',
    'opencode',
    'stdio',
  ]);
  for (const id of ids) {
    const page = await read(prefix + 'examples/' + id + '.md');
    const blocks = [...page.matchAll(/```(?:toml|json)\n([\s\S]+?)\n```/g)].map((m) => m[1]);
    assert.equal(blocks.length, 2, id);
    for (const [i, block] of blocks.entries()) {
      const command = [...(i ? ['cmd', '/d', '/c'] : []), 'npx', '-y', pkg];
      if (id === 'codex') {
        assert(block.includes('[mcp_servers.vrchat.env]'));
        assert(block.includes('command = ' + JSON.stringify(command[0])));
        assert.deepEqual(JSON.parse(block.match(/^args = (.+)$/m)[1]), command.slice(1));
        const env = [...block.matchAll(/^(VRCHAT_MCP_\w+) = "([^"]+)"$/gm)];
        assert.deepEqual(Object.fromEntries(env.map(([, k, v]) => [k, v])), expectedEnv);
      } else {
        const config = JSON.parse(block);
        if (id === 'opencode') {
          assert.deepEqual(config.mcp.servers.vrchat.command, command);
          assert.deepEqual(config.mcp.servers.vrchat.environment, expectedEnv);
        } else {
          const server = id === 'claude-code' ? config : config.mcpServers.vrchat;
          assert.deepEqual([server.command, ...server.args], command);
          assert.deepEqual(server.env, expectedEnv);
        }
      }
    }
  }
}
