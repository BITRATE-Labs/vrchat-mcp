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
  assert.equal(embedded?.replace(/^\r?\n/, ''), text.replaceAll('&', '&amp;').replaceAll('<', '&lt;'));
  assert(text.includes(pkg));
  assert(text.includes('https://vrchatmcp.basicbit.net/llms.txt'));
  assert(text.includes('vrchat_system_time'));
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
