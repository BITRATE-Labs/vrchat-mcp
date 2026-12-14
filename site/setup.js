/* global document, window */
const installer = document.getElementById('installer');
const client = document.getElementById('client');
const system = document.getElementById('system');
const config = document.getElementById('config');
const copy = document.getElementById('copy');
const statusMessage = document.getElementById('status');
const settings = {
  codex: ['~/.codex/config.toml', 'Add the server to your Codex settings, save and restart Codex.'],
  claude: [
    'claude_desktop_config.json',
    'In Claude Desktop, open Settings → Developer → Edit Config. Merge the vrchat entry into mcpServers, save and restart Claude.',
  ],
  copilot: [
    '~/.copilot/mcp-config.json',
    'Merge the vrchat entry into mcpServers in your Copilot user settings. Save and start a new Copilot session in VS Code.',
  ],
  opencode: [
    '~/.config/opencode/opencode.json',
    'Merge the vrchat entry into mcp.servers, save and restart OpenCode.',
  ],
};
const env = {
  VRCHAT_MCP_ALLOW_WRITES: 'false',
  VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'true',
  VRCHAT_MCP_COOKIE_STORE: 'memory',
  VRCHAT_MCP_PIPELINE_ENABLED: 'false',
};

function configuration() {
  const windows = system.value === 'windows';
  const command = windows ? 'cmd' : 'npx';
  const args = [...(windows ? ['/d', '/c', 'npx'] : []), '-y', installer.dataset.package];

  if (client.value === 'codex') {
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

  if (client.value === 'opencode') {
    const vrchat = {
      type: 'local',
      command: [command, ...args],
      environment: env,
      protocol: 'legacy',
      timeout: { startup: 120000 },
    };
    return JSON.stringify({ mcp: { servers: { vrchat } } }, null, 2);
  }

  const vrchat = { command, args, env };
  if (client.value === 'copilot') {
    vrchat.type = 'stdio';
    vrchat.tools = ['*'];
  }
  return JSON.stringify({ mcpServers: { vrchat } }, null, 2);
}

function render() {
  const [file, instructions] = settings[client.value];
  document.getElementById('file').textContent = file;
  document.getElementById('instructions').textContent = instructions;
  config.textContent = configuration();
  config.parentElement.scrollTop = 0;
  statusMessage.textContent = '';
  copy.textContent = 'Copy config';
}

copy.addEventListener('click', async () => {
  const text = config.textContent;
  try {
    await navigator.clipboard.writeText(text);
    if (config.textContent !== text) return;
    copy.textContent = 'Copied';
    statusMessage.textContent = '';
  } catch {
    if (config.textContent !== text) return;
    window.getSelection().selectAllChildren(config);
    copy.textContent = 'Copy config';
    statusMessage.textContent = 'Config selected. Use your device’s Copy command.';
  }
});

system.value = navigator.platform?.startsWith('Win') ? 'windows' : 'unix';
client.addEventListener('change', render);
system.addEventListener('change', render);
render();
installer.hidden = false;
