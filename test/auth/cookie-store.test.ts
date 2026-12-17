import { saveCookieEnvironment, cookieUrl, buildJar } from '../helpers/cookie-env.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getCookieStore } from '../../src/auth/cookieStore.js';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

async function expectCookieRoundTrip() {
  const store = getCookieStore();
  const jar = buildJar();
  await store.save(jar);

  const loaded = await store.load();
  expect(loaded).not.toBeNull();
  const cookieHeader = await loaded!.getCookieString(cookieUrl);
  expect(cookieHeader).toContain('auth=token');
  return store;
}

describe('cookie store', () => {
  const restoreCookieEnvironment = saveCookieEnvironment();
  let tempDir = '';
  let cookieFile = '';

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vrchat-mcp-'));
    cookieFile = path.join(tempDir, 'cookies.json');
  });

  afterEach(async () => {
    restoreCookieEnvironment();
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('persists cookies in file store', async () => {
    process.env.VRCHAT_MCP_COOKIE_STORE = 'file';
    process.env.VRCHAT_MCP_COOKIE_FILE = cookieFile;
    const store = await expectCookieRoundTrip();

    if (process.platform !== 'win32') {
      const stat = await fs.stat(cookieFile);
      expect(stat.mode & 0o777).toBe(0o600);
    }

    await store.clear();
    const afterClear = await store.load();
    expect(afterClear).toBeNull();
  });

  it('stores cookies in memory store', async () => {
    process.env.VRCHAT_MCP_COOKIE_STORE = 'memory';
    await expectCookieRoundTrip();
  });
});
