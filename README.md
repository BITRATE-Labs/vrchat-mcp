<p align="center">
  <img src="assets/logo.svg" alt="VRChat MCP logo" width="112" height="112" />
</p>

# VRChat MCP

VRChat MCP runs on your computer. Use your [MCP client](https://modelcontextprotocol.io/) to find upcoming events, see which friends are online or look up a world in your VRCX history. Unofficial and unaffiliated with VRChat Inc.

[![npm](https://img.shields.io/npm/v/%40basicbit%2Fvrchat-mcp)](https://www.npmjs.com/package/@basicbit/vrchat-mcp) [![license](https://img.shields.io/npm/l/%40basicbit%2Fvrchat-mcp)](./LICENSE)

[Setup](#quick-start) · [Sign in](#sign-in) · [Troubleshooting](#troubleshooting) · [Tools](#tools) · [Configuration](#configuration) · [Privacy](docs/privacy.md)

## Quick start

If your agent can edit its MCP settings, copy this request into chat.

```text
Set up @basicbit/vrchat-mcp locally for my client and operating system.
Use the read-only examples at https://github.com/BITRATE-Labs/vrchat-mcp#quick-start.
Keep my other servers and settings. Tell me if I need to restart the client.
Check vrchat_system_time without signing in and report the UTC timestamp.
```

**Manual setup** requires [Node.js](https://nodejs.org/) **24.15.0 or newer**. Merge the matching example below into your settings and restart the client. It runs `npx` automatically.

**Try it without an account.** Ask the client to call `vrchat_system_time` with no arguments (`{}`). Look for VRChat's current UTC timestamp in the `data` field.

These settings block VRChat API writes, hide the generated write and delete tools, keep cookies in memory and turn off live updates. The package defaults enable writes and persistent login. Your client receives tool results and can read [local VRCX history](docs/vrcx.md) even while signed out. You can [disable VRCX](#configuration).

**Windows** clients that cannot launch `npx` directly can use `"cmd"` as the command and `["/d", "/c", "npx", "-y", "@basicbit/vrchat-mcp"]` as the arguments. For OpenCode, put `"cmd"` first in that same array.

<details>
<summary>Claude Desktop and other clients using <code>mcpServers</code></summary>

```json
{
  "mcpServers": {
    "vrchat": {
      "command": "npx",
      "args": ["-y", "@basicbit/vrchat-mcp"],
      "env": {
        "VRCHAT_MCP_ALLOW_WRITES": "false",
        "VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS": "true",
        "VRCHAT_MCP_COOKIE_STORE": "memory",
        "VRCHAT_MCP_PIPELINE_ENABLED": "false"
      }
    }
  }
}
```

</details>

<details>
<summary>Codex</summary>

Add this section to [`~/.codex/config.toml`](https://developers.openai.com/codex/mcp/).

```toml
[mcp_servers.vrchat]
command = "npx"
args = ["-y", "@basicbit/vrchat-mcp"]
startup_timeout_sec = 120

[mcp_servers.vrchat.env]
VRCHAT_MCP_ALLOW_WRITES = "false"
VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS = "true"
VRCHAT_MCP_COOKIE_STORE = "memory"
VRCHAT_MCP_PIPELINE_ENABLED = "false"
```

</details>

<details>
<summary>VS Code with GitHub Copilot</summary>

Use [Copilot's global configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) in `~/.copilot/mcp-config.json`. If you still use `.vscode/mcp.json`, change the outer key to `servers` and omit `tools`.

```json
{
  "mcpServers": {
    "vrchat": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@basicbit/vrchat-mcp"],
      "tools": ["*"],
      "env": {
        "VRCHAT_MCP_ALLOW_WRITES": "false",
        "VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS": "true",
        "VRCHAT_MCP_COOKIE_STORE": "memory",
        "VRCHAT_MCP_PIPELINE_ENABLED": "false"
      }
    }
  }
}
```

</details>

<details>
<summary>OpenCode V2</summary>

Add the server under [`mcp.servers`](https://opencode.ai/docs/mcp-servers/) in `opencode.json`.

```json
{
  "mcp": {
    "servers": {
      "vrchat": {
        "type": "local",
        "command": ["npx", "-y", "@basicbit/vrchat-mcp"],
        "protocol": "legacy",
        "timeout": { "startup": 120000 },
        "environment": {
          "VRCHAT_MCP_ALLOW_WRITES": "false",
          "VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS": "true",
          "VRCHAT_MCP_COOKIE_STORE": "memory",
          "VRCHAT_MCP_PIPELINE_ENABLED": "false"
        }
      }
    }
  }
}
```

</details>

To pin a release, append `@` and the [published version](https://www.npmjs.com/package/@basicbit/vrchat-mcp) to the package name. The [MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.BITRATE-Labs%2Fvrchat-mcp/versions/latest) is `io.github.BITRATE-Labs/vrchat-mcp`.

## Sign in

Sign-in is optional. Use it for your own friends, groups and notifications. The local login form sends credentials to VRChat, and the MCP server holds session cookies. [VRChat's Creator Guidelines](https://hello.vrchat.com/creator-guidelines) advise against requesting or storing login information, tokens or session data. Review the [privacy notes](docs/privacy.md) before connecting your account. Keep the server private and never collect anyone else's credentials.

1. Call `vrchat_auth_begin`. Open the returned `http://127.0.0.1` link on the computer running the server.
2. Enter your credentials and any authenticator or email code in that local form. Keep the same MCP process alive through both steps. Never paste credentials or codes into chat or share the login link.
3. Call `vrchat_auth_status` and look for `loggedIn: true`. Try `vrchat_friends_overview` to see which friends are online. Call `vrchat_auth_logout` to clear the local session.

The quick start forgets your login on restart. For persistence, change `VRCHAT_MCP_COOKIE_STORE` to `keychain` before signing in. If the keychain is unavailable, the server falls back to a plain JSON file at `~/.vrchat-mcp-cookies.json`. You can choose `file` explicitly and set `VRCHAT_MCP_COOKIE_FILE` to a private path.

## Troubleshooting

- **No tools or startup timeout.** Check `node -v` and `npx -v` in the environment your client runs in. If the first install times out, increase the client's startup timeout and retry. `npx -y @basicbit/vrchat-mcp` normally waits silently for MCP requests on stdio.
- **Native install failure.** The keychain (`keytar`) and VRCX (`better-sqlite3`) use native modules. If npm has to compile them, follow the [node-gyp prerequisites](https://github.com/nodejs/node-gyp#installation). On Windows, check Python and the Visual Studio **Desktop development with C++** workload. Linux builds of `keytar` need the libsecret development headers.
- **Login page unavailable or invalid origin.** Reopen the exact link from the running process. An SSH tunnel for your own machine must keep the original loopback port on both ends. Keep the listener private. If the server restarted, call `vrchat_auth_begin` again.
- **Waiting for a code.** While `loggedIn` is false, `pendingTwoFactor` can show `totp` or `emailOtp`. Complete that step in the same browser flow. A cookie file alone does not confirm login. For unattended TOTP accounts, see [headless login](#headless-login).

[Report a bug](https://github.com/BITRATE-Labs/vrchat-mcp/issues/new/choose) with your OS, Node version, client, package version and a redacted reproduction. [Report security issues privately](https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/SECURITY.md).

## Tools

| Task                                                       | Start with                                                               |
| ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| Check your status or find a friend                         | `vrchat_me`, `vrchat_friends_search`, `vrchat_friend_details`            |
| Look up worlds, groups or events                           | `vrchat_worlds_search`, `vrchat_group_profile`, `vrchat_events_upcoming` |
| Find available instances and filter by category or vibe    | `vrchat_instances_discover`, `vrchat_instance_options`                   |
| See friend requests, invites and messages                  | `vrchat_notifications_recent`                                            |
| Check group announcements, group invites and event notices | `vrchat_notifications_v2`                                                |
| Find recent visits in VRCX                                 | `vrcx_instances_recent`                                                  |

See the [tools guide](docs/tools-guide.md) for common workflows and the [catalog](docs/tools.md) for exact inputs and outputs.

For operations without a dedicated tool, call `vrchat_operations` to find an `operationId` and `vrchat_operation_details` to check its schema. Use `vrchat_read` for GET, `vrchat_write` for POST, PUT or PATCH, and `vrchat_delete` for DELETE. Supply parameters in `params` and a JSON payload in `body` when required.

Starting with 0.1.18, releases bundle a reviewed community OpenAPI specification. New upstream operations do not appear automatically. To test a trusted local spec, set `VRCHAT_MCP_SPEC_URL` to the file's absolute path.

## Configuration

Set `VRCHAT_MCP_CONFIG_FILE` to the path of a JSON file. Environment variables override file settings. See the [source defaults](https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/src/config/defaults.json) or `dist/src/config/defaults.json` inside the installed package.

To disable both account writes and local VRCX access, use this file.

```json
{
  "writes": { "allow": false },
  "generatedWriteTools": { "enabled": false },
  "vrcx": { "enabled": false }
}
```

[Local usage counts](docs/usage.md) are off by default. Set `VRCHAT_MCP_USAGE=local` to count activity on this computer. You can inspect or delete the counts. The server never sends a report.

### Write controls

- `VRCHAT_MCP_ALLOW_WRITES=false` blocks account changes. Login and logout remain available. To allow actions such as invites, set it to `true` and configure approvals in your MCP client. Only approve actions you intend to take yourself.
- `VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS=true` hides both `vrchat_write` and `vrchat_delete`. The equivalent read switch is `VRCHAT_MCP_DISABLE_GENERATED_READ_TOOLS`. To limit a router, list operation IDs in `generatedReadTools.operationIds` or `generatedWriteTools.operationIds`. An empty list adds no restriction.
- Set `groups.allowlist` to a list of group IDs to limit group writes. For `vrchat_gallery_image_upload`, set `uploads.allowedRoots` to absolute directories containing the static PNGs you want to allow. The upload goes to your account gallery. Group permissions are checked separately when attaching it to a post or event.

### Headless login

Only use this for a TOTP account you own and operate. The server can sign in automatically after a VRChat API request returns 401. Set all three environment variables to enable it.

| Variable                 | Value                                               |
| ------------------------ | --------------------------------------------------- |
| `VRCHAT_MCP_USERNAME`    | Username or email                                   |
| `VRCHAT_MCP_PASSWORD`    | Password                                            |
| `VRCHAT_MCP_TOTP_SECRET` | Base32 authenticator secret, with or without spaces |

Anyone with access to this environment has both factors. Keep the values in a secret store or a private env file (mode `0600` on Unix). If the MCP host replaces the child environment, launch through a wrapper that loads that file and runs the installed executable. Give the service account access to the file and executable.

```sh
#!/bin/sh
set -a
. /etc/vrchat-mcp/bot.env
set +a
exec vrchat-mcp "$@"
```

On successful login the server saves cookies and retries the original request once. If VRChat requests an email code, use `vrchat_auth_begin`. Automatic login cannot complete that challenge. Remove the three variables and restart before logging out to prevent reauthentication.

The server allows one attempt every 10 minutes and waits 60 minutes after a failed or interrupted attempt. A cooldown error gives the next allowed time. Keychain and file storage share this limit across processes via `<cookie file>.autologin.json` and a short-lived lock. If the record cannot be written, automatic login is skipped. With `memory` each process starts fresh, so use persistent storage for clients that restart the server per call.

### Local Streamable HTTP

Clients on this computer can share one VRChat login, cache and live connection. All clients get access to that account. Keep the listener on loopback and never expose it as a hosted service.

Start a read-only listener from PowerShell.

```powershell
$env:VRCHAT_MCP_HTTP_BEARER_TOKEN = node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
$env:VRCHAT_MCP_ALLOW_WRITES = "false"
npx -y @basicbit/vrchat-mcp --transport http
```

Connect to `http://127.0.0.1:8765/mcp` and send `Authorization: Bearer <token>` on each request. Supply the same secret (at least 32 characters) to the client through a secret store or inherited environment. Keep it out of URLs and checked-in files.

Use `--port` and `--path` to change the endpoint. Idle sessions expire after 30 minutes. Active response streams stay open, including server-sent events for resource subscriptions.

<details>
<summary>Environment variables for HTTP and logging</summary>

| Variable                                       | Default or purpose                                         |
| ---------------------------------------------- | ---------------------------------------------------------- |
| `VRCHAT_MCP_TRANSPORT`                         | `stdio` by default, `http` for loopback                    |
| `VRCHAT_MCP_HTTP_PORT`, `VRCHAT_MCP_HTTP_PATH` | `8765` and `/mcp`                                          |
| `VRCHAT_MCP_HTTP_MAX_SESSIONS`                 | 8 concurrent sessions                                      |
| `VRCHAT_MCP_HTTP_RATE_LIMIT_PER_MINUTE`        | 300 requests per client                                    |
| `VRCHAT_MCP_HTTP_SESSION_IDLE_TIMEOUT_MS`      | 1800000 milliseconds                                       |
| `VRCHAT_MCP_LOG_LEVEL`                         | `debug`, `info` (default), `warn` or `error`               |
| `VRCHAT_MCP_USER_AGENT`                        | Identify your application and include a contact for VRChat |

</details>

## Development

See [Contributing](https://github.com/BITRATE-Labs/vrchat-mcp/blob/main/CONTRIBUTING.md) for setup, tests and schema generation. Released under the [MIT license](LICENSE).
