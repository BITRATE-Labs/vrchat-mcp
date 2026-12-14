import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const out = new URL('dist/', root);
const read = (file) => readFile(new URL(file, root), 'utf8');
const write = (file, text) => writeFile(new URL(file, out), text);
const manifest = JSON.parse(await read('../package.json'));
const minimumNode = manifest.engines.node.replace(/^>=/, '');
const pkg = manifest.name + '@' + manifest.version;
const home = 'https://vrchatmcp.basicbit.net/';
const env = {
  VRCHAT_MCP_ALLOW_WRITES: 'false',
  VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'true',
  VRCHAT_MCP_COOKIE_STORE: 'memory',
  VRCHAT_MCP_PIPELINE_ENABLED: 'false',
};

const clients = {
  codex: [
    'Codex',
    'Merge the server section into `~/.codex/config.toml`. Restart Codex.',
    'https://developers.openai.com/codex/mcp/',
  ],
  'claude-code': [
    'Claude Code',
    'Pass the single server object below to `claude mcp add-json vrchat` as one JSON argument. The default scope is local to this project. Check `claude mcp list` and restart the session.',
    'https://code.claude.com/docs/en/mcp',
  ],
  'claude-desktop': [
    'Claude Desktop',
    'Open Settings → Developer → Edit Config. Merge into `mcpServers` in `claude_desktop_config.json`, save and restart Claude Desktop.',
    'https://modelcontextprotocol.io/docs/develop/connect-local-servers',
  ],
  cursor: [
    'Cursor',
    'For the desktop editor, merge into `mcpServers` in `~/.cursor/mcp.json`. Reload the editor.',
    'https://cursor.com/docs/context/mcp',
  ],
  gemini: [
    'Gemini CLI',
    'Merge into `mcpServers` in `~/.gemini/settings.json` and restart Gemini CLI.',
    'https://geminicli.com/docs/tools/mcp-server/',
  ],
  copilot: [
    'GitHub Copilot in VS Code',
    'Merge into `mcpServers` in `~/.copilot/mcp-config.json` or `$COPILOT_HOME/mcp-config.json` if set. Start a new Copilot session. The older editor-managed `.vscode/mcp.json` uses a different format.',
    'https://code.visualstudio.com/docs/agents/reference/mcp-configuration',
  ],
  opencode: [
    'OpenCode v2',
    'Merge into `mcp.servers` in `~/.config/opencode/opencode.json` and restart OpenCode.',
    'https://opencode.ai/docs/mcp-servers/',
  ],
  stdio: [
    'Other local stdio clients',
    'Use the command, arguments and environment from this entry in the format your client supports. The example uses the common `mcpServers` wrapper.',
    'https://modelcontextprotocol.io/docs/develop/connect-local-servers',
  ],
};

function example(client, windows) {
  const command = windows ? 'cmd' : 'npx';
  const args = [...(windows ? ['/d', '/c', 'npx'] : []), '-y', pkg];
  if (client === 'codex') {
    return [
      '[mcp_servers.vrchat]',
      'command = ' + JSON.stringify(command),
      'args = [' + args.map((arg) => JSON.stringify(arg)).join(', ') + ']',
      'startup_timeout_sec = 120',
      '',
      '[mcp_servers.vrchat.env]',
      ...Object.entries(env).map(([key, value]) => key + ' = ' + JSON.stringify(value)),
    ].join('\n');
  }
  const vrchat = { command, args, env };
  if (client === 'opencode') {
    const local = {
      type: 'local',
      command: [command, ...args],
      environment: env,
      protocol: 'legacy',
      timeout: { startup: 120000 },
    };
    return JSON.stringify({ mcp: { servers: { vrchat: local } } }, null, 2);
  }
  if (client === 'copilot') vrchat.tools = ['*'];
  if (['copilot', 'cursor', 'claude-code'].includes(client)) vrchat.type = 'stdio';
  return JSON.stringify(client === 'claude-code' ? vrchat : { mcpServers: { vrchat } }, null, 2);
}

const render = (text) =>
  text
    .replaceAll('{{package}}', pkg)
    .replaceAll('{{version}}', manifest.version)
    .replaceAll('{{minimumNode}}', minimumNode);

await mkdir(new URL('examples/', out), { recursive: true });
const instructions = render(await read('agent.txt')).trim();
await write('agent.txt', instructions + '\n');
const escaped = instructions.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
await write(
  'index.html',
  render(await read('index.html')).replace('{{instructions}}', () => escaped)
);
await copyFile(new URL('../assets/logo.svg', root), new URL('logo.svg', out));
for (const file of ['site.css', 'setup.js', 'portal.svg']) {
  await copyFile(new URL(file, root), new URL(file, out));
}

const basics =
  'Use Node.js ' +
  minimumNode +
  ' or newer with npx. Add only the vrchat server. Preserve other settings. These examples disable VRChat writes and live updates, hide generated writes and store cookies in memory.';
const check =
  'Call `vrchat_system_time` with no arguments after reconnecting. Expect the current UTC timestamp in `data`. No VRChat login is required.';
const index = [
  '# VRChat MCP',
  '',
  '> Local setup for ' + pkg + '. Each client has Windows and macOS/Linux examples.',
  '',
  basics,
  '',
  '## Client setup',
  '',
];

for (const [id, [name, setup, docs]] of Object.entries(clients)) {
  const file = 'examples/' + id + '.md';
  index.push('- [' + name + '](' + home + file + ')');
  const page = ['# VRChat MCP for ' + name, '', basics, '', setup, ''];
  for (const windows of [false, true]) {
    page.push(
      windows ? '## Windows' : '## macOS and Linux',
      '',
      id === 'codex' ? '```toml' : '```json',
      example(id, windows),
      '```',
      ''
    );
  }
  page.push('## Check the connection', '', check, '', '[Client documentation](' + docs + ')', '');
  await write(file, page.join('\n'));
}
index.push(
  '',
  '## Verification',
  '',
  check,
  '',
  '## Reference',
  '',
  '- [Setup and troubleshooting](https://github.com/BITRATE-Labs/vrchat-mcp#quick-start)',
  '- [Available tools](https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/docs/tools-guide.md)',
  '- [Privacy](https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/docs/privacy.md)',
  ''
);
await write('llms.txt', index.join('\n'));
