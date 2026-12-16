import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import {
  displayCatalog,
  readCatalog,
  readOnlyEnv,
  standardEnv,
  verifyRelease,
} from './catalog.mjs';

const root = new URL('./', import.meta.url);
const out = new URL('dist/', root);
const read = (file) => readFile(new URL(file, root), 'utf8');
const write = (file, text) => writeFile(new URL(file, out), text);
const manifest = JSON.parse(await read('../package.json'));
const minimumNode = manifest.engines.node.replace(/^>=/, '');
const pkg = manifest.name + '@' + manifest.version;
const home = 'https://bitrate-labs.github.io/vrchat-mcp/';
const release = 'https://github.com/BITRATE-Labs/vrchat-mcp/blob/v' + manifest.version;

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

function example(client, windows, env) {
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

const { values } = parseArgs({ options: { 'verify-release': { type: 'string' } } });
const catalog = displayCatalog(await readCatalog());
if (values['verify-release'] !== undefined) {
  await verifyRelease(values['verify-release'], manifest, catalog);
}
const { sections, technical, optional, hidden, toolCount, operationCount, source } = catalog;
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const code = (name) => '<code>' + escapeHtml(name) + '</code>';

function actionList(actions) {
  const items = actions.map(({ description, name, via }) => {
    const names = via ? code(via) + ' → ' + code(name) : code(name);
    return `<li>${escapeHtml(description)}<span class="names">${names}</span></li>`;
  });
  return '<ul>' + items.join('\n') + '</ul>';
}

function topic([title, actions]) {
  const groups = Map.groupBy(actions, (action) => action.heading);
  const blocks = groups.has(undefined) ? [actionList(groups.get(undefined))] : [];
  for (const [heading, items] of groups) {
    if (heading) blocks.push('<h3>' + escapeHtml(heading) + '</h3>', actionList(items));
  }
  return `<details><summary>${escapeHtml(title)}</summary>
    ${blocks.join('\n')}</details>`;
}

// Keep each column independent so opening a topic doesn't move its neighbor.
const middle = Math.ceil(sections.length / 2);
const directory = [sections.slice(0, middle), sections.slice(middle)]
  .map((column) => '<div>' + column.map(topic).join('\n') + '</div>')
  .join('\n');

const render = (text) =>
  text
    .replaceAll('{{package}}', pkg)
    .replaceAll('{{home}}', home)
    .replaceAll('{{release}}', release)
    .replaceAll('{{version}}', manifest.version)
    .replaceAll('{{minimumNode}}', minimumNode);

const agent = render(await read('agent.txt')).trim();

async function buildSetup(prefix, title, access, env) {
  const environment = Object.entries(env)
    .map(([key, value]) => key + '=' + value)
    .join(', ');
  const instructions = agent
    .replace('{{access}}', access)
    .replace('{{setupIndex}}', home + prefix + 'llms.txt')
    .replace('{{environment}}', environment);
  await mkdir(new URL(prefix + 'examples/', out), { recursive: true });
  await write(prefix + 'agent.txt', instructions + '\n');

  const basics = `Use Node.js ${minimumNode} or newer with npx. Add only the vrchat server. Preserve other settings. ${access} Keep session cookies in memory and live updates off.`;
  const check =
    'Call `vrchat_system_time` with no arguments after reconnecting. Expect the current UTC timestamp in `data`. No VRChat login is required.';
  const index = [
    '# VRChat MCP',
    '',
    '> ' + title + ' for ' + pkg + '. Each client has Windows and macOS/Linux examples.',
    '',
    basics,
    '',
    '## Client setup',
    '',
  ];

  for (const [id, [name, setup, docs]] of Object.entries(clients)) {
    const file = 'examples/' + id + '.md';
    index.push('- [' + name + '](' + home + prefix + file + ')');
    const page = ['# VRChat MCP for ' + name, '', basics, '', setup, ''];
    for (const windows of [false, true]) {
      page.push(
        windows ? '## Windows' : '## macOS and Linux',
        '',
        id === 'codex' ? '```toml' : '```json',
        example(id, windows, env),
        '```',
        ''
      );
    }
    page.push('## Check the connection', '', check, '', '[Client documentation](' + docs + ')', '');
    await write(prefix + file, page.join('\n'));
  }
  index.push(
    '',
    '## Verification',
    '',
    check,
    '',
    '## Reference',
    '',
    '- [Configuration](https://github.com/BITRATE-Labs/vrchat-mcp#configuration)',
    '- [Troubleshooting](https://github.com/BITRATE-Labs/vrchat-mcp#troubleshooting)',
    '- [What you can do](' + home + '#tools)',
    '- [Tool guide](' + release + '/docs/tools-guide.md)',
    '- [Tool schemas and operation IDs](' + release + '/docs/tools.md)',
    '- [Privacy](https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/docs/privacy.md)',
    ''
  );
  await write(prefix + 'llms.txt', index.join('\n'));
  return instructions;
}

const instructions = await buildSetup(
  '',
  'Standard setup',
  'Use the default tools, which can make changes in VRChat after I sign in.',
  standardEnv
);
const readOnlyInstructions = await buildSetup(
  'read-only/',
  'Read-only setup',
  'Set up read-only access. Block VRChat writes and hide the generated write and delete tools.',
  readOnlyEnv
);

await write(
  'index.html',
  render(await read('index.html'))
    .replace('{{topics}}', () => directory)
    .replace('{{toolCount}}', String(toolCount))
    .replace('{{operationCount}}', String(operationCount))
    .replace('{{hiddenTools}}', () => new Intl.ListFormat('en').format(hidden.map(code)))
    .replace('{{technicalTools}}', () => actionList(technical))
    .replace('{{optionalTools}}', () => actionList(optional))
    .replace('{{specAuthor}}', () => escapeHtml(source.author))
    .replace('{{specVersion}}', () => escapeHtml(source.version))
    .replace('{{specLicense}}', () => escapeHtml(source.license))
    .replace('{{instructions}}', () => escapeHtml(instructions))
    .replace('{{readOnlyInstructions}}', () => escapeHtml(readOnlyInstructions))
);
await write('vrchatapi-license.txt', source.notice);
for (const file of ['site.css', 'setup.js', 'logo.svg', 'portal.svg']) {
  await copyFile(new URL(file, root), new URL(file, out));
}
