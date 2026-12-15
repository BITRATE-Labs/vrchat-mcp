import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (file) => readFile(new URL('./dist/' + file, import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const pkg = manifest.name + '@' + manifest.version;
const expectedEnv = {
  VRCHAT_MCP_ALLOW_WRITES: 'false',
  VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'true',
  VRCHAT_MCP_COOKIE_STORE: 'memory',
  VRCHAT_MCP_PIPELINE_ENABLED: 'false',
};

test('one setup request works with and without browser scripting', async () => {
  const html = await read('index.html');
  const text = (await read('agent.txt')).trim();
  assert.match(html, /Copy Agent Instructions/);
  assert.match(html, /href="agent.txt"/);
  assert.doesNotMatch(html, /<pre\b|<select\b|VRCHAT_MCP_|\{\{/);
  const embedded = html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)?.[1];
  // HTML ignores one opening line break in a textarea.
  assert.equal(
    embedded?.replace(/^\r?\n/, ''),
    text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  );
  assert(text.includes(pkg));
  assert(text.includes('https://vrchatmcp.basicbit.net/llms.txt'));
  assert(text.includes('vrchat_system_time'));
});

test('the Tools link leads to plain-language topics with optional names', async () => {
  const html = await read('index.html');
  assert.match(html, /<a href="#tools">Tools<\/a>/);
  assert.match(html, /<section id="tools"/);
  assert.match(html, /<input id="show-names" type="checkbox" \/> Show tool names/);
  assert.match(html, /<summary>Friends &amp; people<\/summary>/);
  assert.match(html, /<summary>Groups &amp; members<\/summary>/);
  assert.match(html, /<summary>How the MCP tools work<\/summary>/);
  assert.match(html, /<code>vrchat_read<\/code> → <code>getMutuals<\/code>/);
  assert.match(html, /<code>vrchat_write<\/code> → <code>acceptFriendRequest<\/code>/);
  assert.match(html, /<code>vrchat_delete<\/code> → <code>unfriend<\/code>/);
  assert.match(await read('llms.txt'), /vrchatmcp\.basicbit\.net\/#tools/);
});

test('topics cover the catalog once and distinguish actions that require writes', async () => {
  const html = await read('index.html');
  const catalog = await readFile(new URL('../docs/tools.md', import.meta.url), 'utf8');
  const technical = html.split('<details class="technical">')[1].split('</details>')[0];
  const topics = html.split('<div class="topics">')[1].split('<details class="technical">')[0];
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
  for (const [, content] of topics.matchAll(/<details>([\s\S]*?)<\/details>/g)) {
    const [reads, writes = ''] = content.split('<h3>With changes enabled</h3>');
    for (const [part, write] of [
      [reads, false],
      [writes, true],
    ]) {
      for (const [, name] of part.matchAll(/<code>(\w+)<\/code>/g)) {
        if (!routers.includes(name)) actual.push([name, write]);
      }
    }
  }
  assert.deepEqual(actual.sort(), expected.sort());
});

test('the index links to usable read-only examples on both platforms', async () => {
  const index = await read('llms.txt');
  const ids = [
    ...index.matchAll(/https:\/\/vrchatmcp\.basicbit\.net\/examples\/([a-z-]+)\.md/g),
  ].map((m) => m[1]);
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
    const page = await read('examples/' + id + '.md');
    const blocks = [...page.matchAll(/```(?:toml|json)\n([\s\S]+?)\n```/g)].map((m) => m[1]);
    assert.equal(blocks.length, 2, id);
    for (const [i, block] of blocks.entries()) {
      const command = [...(i ? ['cmd', '/d', '/c'] : []), 'npx', '-y', pkg];
      if (id === 'codex') {
        assert(block.includes('[mcp_servers.vrchat.env]'));
        assert(block.includes('command = ' + JSON.stringify(command[0])));
        assert.deepEqual(JSON.parse(block.match(/^args = (.+)$/m)[1]), command.slice(1));
        for (const [key, val] of Object.entries(expectedEnv))
          assert(block.includes(key + ' = ' + JSON.stringify(val)));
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
});
