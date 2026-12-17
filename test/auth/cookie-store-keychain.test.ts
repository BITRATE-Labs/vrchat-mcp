import { saveCookieEnvironment, cookieUrl, buildJar } from '../helpers/cookie-env.js';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const keytarMock = {
  getPassword: vi.fn(),
  setPassword: vi.fn(),
  deletePassword: vi.fn(),
};

vi.mock('keytar', () => ({
  default: keytarMock,
}));

describe('cookie store (keychain)', () => {
  const restoreCookieEnvironment = saveCookieEnvironment();
  let tempDir: string | null = null;

  beforeEach(() => {
    process.env.VRCHAT_MCP_COOKIE_STORE = 'keychain';
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vrchat-mcp-keychain-'));
    process.env.VRCHAT_MCP_COOKIE_FILE = path.join(tempDir, 'cookies.json');
    keytarMock.getPassword.mockReset();
    keytarMock.setPassword.mockReset();
    keytarMock.deletePassword.mockReset();
    vi.resetModules();
  });

  afterEach(() => {
    restoreCookieEnvironment();
    if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
    tempDir = null;
  });

  it('saves, loads, and clears cookies via keychain', async () => {
    const { getCookieStore } = await import('../../src/auth/cookieStore.js');
    const store = getCookieStore();

    const jar = buildJar();
    await store.save(jar);
    expect(keytarMock.setPassword).toHaveBeenCalledTimes(1);

    const serialized = await jar.serialize();
    if (!serialized) throw new Error('Failed to serialize jar');
    keytarMock.getPassword.mockResolvedValueOnce(JSON.stringify(serialized));

    const loaded = await store.load();
    const header = await loaded!.getCookieString(cookieUrl);
    expect(header).toContain('auth=token');

    await store.clear();
    expect(keytarMock.deletePassword).toHaveBeenCalledTimes(1);
  });

  it('falls back to file storage when keychain operations fail', async () => {
    keytarMock.setPassword.mockRejectedValueOnce(new Error('backend unavailable'));
    keytarMock.getPassword.mockRejectedValueOnce(new Error('backend unavailable'));

    const { getCookieStore } = await import('../../src/auth/cookieStore.js');
    const store = getCookieStore();

    await store.save(buildJar());

    const loaded = await store.load();
    const header = await loaded!.getCookieString(cookieUrl);
    expect(header).toContain('auth=token');
  });
});
