import { afterEach, describe, expect, it, vi } from 'vitest';
import { getConfig, resetConfigCacheForTest } from '../../src/config/index.js';
import { useMockEnvironment } from '../helpers/mock-environment.js';

describe('mock MCP environment', () => {
  const environment = useMockEnvironment();

  afterEach(() => {
    vi.unstubAllEnvs();
    resetConfigCacheForTest();
  });

  it('isolates local data and connections from host overrides', () => {
    vi.stubEnv('VRCHAT_MCP_GROUP_ALLOWLIST', 'grp_host');
    vi.stubEnv('VRCHAT_MCP_PIPELINE_ENABLED', 'true');
    vi.stubEnv('VRCHAT_MCP_COOKIE_STORE', 'file');
    vi.stubEnv('VRCHAT_MCP_CONFIG_FILE', 'host-config.json');
    const env = environment();
    expect(process.env.VRCHAT_MCP_CONFIG_FILE).toBe('host-config.json');
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);

    expect(env.HOME).toBe(env.APPDATA);
    expect(env.HOME).toBe(env.USERPROFILE);
    const config = getConfig();
    expect(config.vrcx.enabled).toBe(false);
    expect(config.pipeline.enabled).toBe(false);
    expect(config.auth.cookieStore).toBe('memory');
    expect(config.groups.allowlist).toEqual([]);
  });
});
