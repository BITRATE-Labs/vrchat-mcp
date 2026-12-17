import type { Client } from '@modelcontextprotocol/sdk/client';
import { waitForEnter } from '../../scripts/client-options.js';
import type { LiveConfig } from './live-config.js';

function isLoggedIn(result: unknown): boolean {
  if (!result || typeof result !== 'object') return false;
  const record = result as { structuredContent?: unknown };
  const structured = record.structuredContent as { loggedIn?: unknown } | undefined;
  return structured?.loggedIn === true;
}

function isToolError(result: unknown): boolean {
  return Boolean(
    result && typeof result === 'object' && (result as { isError?: unknown }).isError === true
  );
}

async function hasUsableSession(client: Client): Promise<boolean> {
  try {
    const status = await client.callTool({ name: 'vrchat_auth_status', arguments: {} });
    if (!isLoggedIn(status)) return false;

    const me = await client.callTool({ name: 'vrchat_me', arguments: {} });
    return !isToolError(me);
  } catch {
    return false;
  }
}

export async function ensureLoggedIn(
  client: Client,
  liveConfig?: LiveConfig | null
): Promise<void> {
  if (await hasUsableSession(client)) return;

  const begin = await client.callTool({ name: 'vrchat_auth_begin', arguments: {} });
  const structured = begin.structuredContent as { url?: string } | undefined;
  const url = structured?.url;
  if (url) {
    console.error(`Open in browser: ${url}`);
  }

  if (!process.stdin.isTTY) {
    throw new Error(
      'Not logged in and stdin is not a TTY. Run in an interactive shell or provide a valid cookie file.'
    );
  }

  const timeoutMs = liveConfig?.loginTimeoutSec ? liveConfig.loginTimeoutSec * 1000 : undefined;
  const waited = await waitForEnter(timeoutMs);
  if (!waited) {
    throw new Error('Login prompt timed out.');
  }

  if (!(await hasUsableSession(client))) {
    throw new Error('Login did not complete.');
  }
}
