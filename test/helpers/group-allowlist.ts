import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, vi } from 'vitest';

export function groupAllowlistFixture() {
  let tempDir: string | null = null;

  beforeEach(() => {
    vi.stubEnv('VRCHAT_MCP_CONFIG_FILE', undefined);
    vi.stubEnv('VRCHAT_MCP_GROUP_ALLOWLIST', undefined);
    vi.stubEnv('VRCHAT_MCP_ALLOW_WRITES', undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
    tempDir = null;
  });

  function setGroupAllowlist(allowlist: string[]) {
    expect(tempDir).toBeNull();
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vrchat-mcp-config-'));
    const filePath = path.join(tempDir, 'config.json');
    fs.writeFileSync(filePath, JSON.stringify({ groups: { allowlist } }), 'utf8');
    vi.stubEnv('VRCHAT_MCP_CONFIG_FILE', filePath);
  }

  return { setGroupAllowlist };
}
