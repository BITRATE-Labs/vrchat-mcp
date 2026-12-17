import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll } from 'vitest';

export function useMockEnvironment() {
  let home: string;
  beforeAll(() => {
    home = mkdtempSync(path.join(tmpdir(), 'vrchat-mcp-mock-'));
    writeFileSync(path.join(home, 'config.json'), JSON.stringify({ vrcx: { enabled: false } }));
  });
  afterAll(() => {
    if (home) rmSync(home, { recursive: true, force: true });
  });

  return () => {
    // The harness merges these overrides into the parent environment and omits undefined keys.
    const overrides: Record<string, string | undefined> = {};
    for (const key of Object.keys(process.env)) {
      if (key.toUpperCase().startsWith('VRCHAT_MCP_')) overrides[key] = undefined;
    }
    return {
      ...overrides,
      HOME: home,
      USERPROFILE: home,
      APPDATA: home,
      LOCALAPPDATA: home,
      VRCHAT_MCP_CONFIG_FILE: path.join(home, 'config.json'),
      VRCHAT_MCP_PIPELINE_ENABLED: 'false',
      VRCHAT_MCP_COOKIE_STORE: 'memory',
    };
  };
}
