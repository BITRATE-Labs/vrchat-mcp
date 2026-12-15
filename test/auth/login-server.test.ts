import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { RequestInfo, RequestInit } from 'undici';

const authModulePath = '../../src/auth/index.js';

interface AuthManagerLike {
  init: () => Promise<void>;
  startLoginServer: () => Promise<{ url: string; token: string }>;
  logout: () => Promise<void>;
  getStatus: () => { loggedIn: boolean };
  getCookieValue: (name: string, url?: string) => Promise<string | undefined>;
}

interface MockFetchEntry {
  status: number;
  json: unknown;
  cookies?: string[];
}

async function getAuthManager(): Promise<AuthManagerLike> {
  const mod = (await import(authModulePath)) as unknown as {
    authManager: AuthManagerLike;
  };
  return mod.authManager;
}

function getTargetUrl(input: RequestInfo): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  if (typeof input === 'object' && input !== null && 'url' in input) {
    const url = (input as { url?: unknown }).url;
    if (typeof url === 'string') return url;
  }
  return '';
}

function createMockFetch(queue: MockFetchEntry[], realFetch: typeof fetch) {
  return vi.fn((input: RequestInfo, init?: RequestInit) => {
    const target = getTargetUrl(input);
    if (target.startsWith('http://127.0.0.1')) {
      return realFetch(input, init);
    }
    const next = queue.shift();
    if (!next) {
      return Promise.reject(new Error('Unexpected fetch call'));
    }
    return Promise.resolve({
      status: next.status,
      headers: { getSetCookie: () => next.cookies ?? [] },
      json: () => Promise.resolve(next.json),
    } as Response);
  });
}

describe.sequential('auth login server', () => {
  const realFetch = globalThis.fetch;
  const prevStore = process.env.VRCHAT_MCP_COOKIE_STORE;

  beforeEach(() => {
    process.env.VRCHAT_MCP_COOKIE_STORE = 'memory';
  });

  afterEach(async () => {
    if (globalThis.fetch !== realFetch) {
      globalThis.fetch = realFetch;
    }
    const authManager = await getAuthManager();
    await authManager.logout();
    if (prevStore === undefined) {
      delete process.env.VRCHAT_MCP_COOKIE_STORE;
    } else {
      process.env.VRCHAT_MCP_COOKIE_STORE = prevStore;
    }
  });

  it('reuses the same server when already running', async () => {
    const authManager = await getAuthManager();
    const first = await authManager.startLoginServer();
    const second = await authManager.startLoginServer();
    expect(second.token).toBe(first.token);
    expect(second.url).toContain(`token=${first.token}`);
  });

  it('rejects invalid tokens', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.searchParams.set('token', 'nope');
    const res = await fetch(parsed.toString());
    expect(res.status).toBe(403);
    const body = await res.text();
    expect(body).toContain('Invalid token');
  });

  it('keeps the browser Origin intact on same-origin form posts', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);

    // 'no-referrer' makes browsers serialize the form POST Origin as `null`,
    // which the loopback origin check then rejects.
    const page = await fetch(parsed.toString());
    expect(page.headers.get('referrer-policy')).not.toBe('no-referrer');

    const post = (origin: string) =>
      fetch(new URL('/submit' + parsed.search, parsed.origin).toString(), {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', origin },
        body: 'username=&password=',
      });

    expect((await post(parsed.origin)).status).toBe(200);
    const rejected = await post('null');
    expect(rejected.status).toBe(403);
    const body = await rejected.text();
    expect(body).toContain('Invalid origin');
    expect(body).toContain(parsed.origin);
    expect(body).not.toContain(parsed.search);
  });

  it('renders the login form on GET', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const body = await res.text();
    expect(body).toContain('VRChat MCP Login');
    expect(body).toContain('Username');
    expect(body).toContain('Password');
  });

  it('returns a validation error when credentials are missing', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const res = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=&password=',
    });

    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain('Username and password are required');
  });

  it('rejects oversized login submissions', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const res = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: `username=test&password=${'x'.repeat(17_000)}`,
    });

    expect(res.status).toBe(413);
    const body = await res.text();
    expect(body).toContain('Request body too large');
  });

  it('prompts for TOTP when required', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 200,
        json: { requiresTwoFactorAuth: ['totp'] },
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    const res = await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret&totp=',
    });

    const body = await res.text();
    expect(body).toContain('Authenticator code required');
    expect(body).toContain('Authenticator code');
    expect(body).not.toContain('class="error">2FA');
    expect(body).not.toContain('name="username"');
    expect(body).not.toContain('name="password"');
    expect(authManager.getStatus()).toEqual({ loggedIn: false, pendingTwoFactor: 'totp' });
    expect(await authManager.getCookieValue('auth')).toBeUndefined();
    await authManager.init();
    expect(authManager.getStatus().loggedIn).toBe(false);
    expect(await authManager.getCookieValue('auth')).toBeUndefined();
  });

  it('reset discards pending challenges and old code forms cannot resume them', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 200,
        json: { requiresTwoFactorAuth: ['totp'] },
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret&totp=',
    });

    expect(authManager.getStatus()).toEqual({ loggedIn: false, pendingTwoFactor: 'totp' });

    parsed.pathname = '/reset';
    await realFetch(parsed.toString());

    await authManager.init();
    expect(await authManager.getCookieValue('auth')).toBeUndefined();
    expect(authManager.getStatus()).toEqual({ loggedIn: false });
    parsed.pathname = '/submit';
    const stale = await realFetch(parsed.toString(), {
      method: 'POST',
      body: 'factorKind=totp&code=123456',
    });
    expect(await stale.text()).toContain('Start a new login');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('accepts unified TOTP code input on the original challenge without replaying credentials', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 200,
        json: { requiresTwoFactorAuth: ['totp'] },
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
      {
        status: 200,
        json: { verified: true },
        cookies: ['twoFactorAuth=ok; Domain=vrchat.cloud; Path=/'],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret&totp=',
    });

    const res = await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'factorKind=totp&code=123456',
    });

    const body = await res.text();
    expect(body).toContain('Login successful');
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    const [endpoint, verification] = vi.mocked(globalThis.fetch).mock.calls[1];
    expect(endpoint).toBe('https://api.vrchat.cloud/api/1/auth/twofactorauth/totp/verify');
    expect(verification?.headers).toMatchObject({ cookie: 'auth=token' });
    expect(verification?.headers).not.toHaveProperty('authorization');
    expect(verification?.body).toBe(JSON.stringify({ code: '123456' }));
    expect(authManager.getStatus()).toEqual({ loggedIn: true });
    expect(await authManager.getCookieValue('auth')).toBe('token');
    expect(await authManager.getCookieValue('twoFactorAuth')).toBe('ok');
  });

  it('encodes the two credential fields independently before Basic authentication', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const target = new URL(url);
    target.pathname = '/submit';
    globalThis.fetch = createMockFetch(
      [{ status: 200, json: { id: 'usr_test' }, cookies: ['auth=test; Path=/'] }],
      realFetch
    );

    const res = await realFetch(target, {
      method: 'POST',
      body: new URLSearchParams({ username: 'test+tag@example.org', password: 'p:a%+ s/é' }),
    });

    expect(await res.text()).toContain('Login successful');
    const expected = Buffer.from('test%2Btag%40example.org:p%3Aa%25%2B%20s%2F%C3%A9').toString(
      'base64'
    );
    expect(vi.mocked(globalThis.fetch).mock.calls[0][1]?.headers).toMatchObject({
      authorization: 'Basic ' + expected,
    });
  });

  it('clears cached pages when switching accounts, including the pending stage', async () => {
    const { cacheManager } = await import('../../src/services/cache.js');
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const target = new URL(url);
    target.pathname = '/submit';
    globalThis.fetch = createMockFetch(
      [
        { status: 200, json: { id: 'usr_A' }, cookies: ['auth=a; Path=/'] },
        { status: 200, json: { requiresTwoFactorAuth: ['totp'] }, cookies: ['auth=b; Path=/'] },
        { status: 200, json: { verified: true }, cookies: ['twoFactorAuth=ok; Path=/'] },
      ],
      realFetch
    );
    const submit = async (body: string) =>
      (await realFetch(target, { method: 'POST', body })).text();
    await submit('username=first&password=secret');
    expect(authManager.getStatus()).toEqual({ loggedIn: true });
    cacheManager.set('notifications:v2:limit=50', 'first user', 60_000, ['notifications']);
    cacheManager.set('friends', 'first user', 60_000);
    await submit('username=second&password=secret');
    expect(authManager.getStatus()).toEqual({ loggedIn: false, pendingTwoFactor: 'totp' });
    expect(cacheManager.get('notifications:v2:limit=50')).toBeUndefined();
    expect(cacheManager.get('friends')).toBeUndefined();
    cacheManager.set('notifications:recent', 'pending', 60_000, ['notifications']);
    await submit('factorKind=totp&code=123456');
    expect(authManager.getStatus()).toEqual({ loggedIn: true });
    expect(cacheManager.get('notifications:recent')).toBeUndefined();
    cacheManager.set('notifications:recent', 'second user', 60_000);
    await authManager.logout();
    expect(cacheManager.get('notifications:recent')).toBeUndefined();
  });

  it('reports TOTP verification errors', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 200,
        json: { requiresTwoFactorAuth: ['totp'] },
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
      {
        status: 401,
        json: {},
        cookies: [],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    const res = await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret&totp=123456',
    });

    const body = await res.text();
    expect(body).toContain('TOTP verify failed: 401');
    expect(authManager.getStatus()).toEqual({ loggedIn: false, pendingTwoFactor: 'totp' });
    expect(await authManager.getCookieValue('auth')).toBeUndefined();
  });

  it('prompts for email OTP when required', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 200,
        json: { requiresTwoFactorAuth: ['emailOtp'] },
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    const res = await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret&emailOtp=',
    });

    const body = await res.text();
    expect(body).toContain('Email verification required');
    expect(body).toContain('Email verification code');
    expect(body).not.toContain('class="error">2FA');
    expect(authManager.getStatus()).toEqual({ loggedIn: false, pendingTwoFactor: 'emailOtp' });
    const reopened = await realFetch(url);
    expect(await reopened.text()).toContain('Email verification code');
  });

  it('reports email OTP verification errors', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 200,
        json: { requiresTwoFactorAuth: ['emailOtp'] },
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
      {
        status: 401,
        json: {},
        cookies: [],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    const res = await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret&emailOtp=123456',
    });

    const body = await res.text();
    expect(body).toContain('Email OTP verify failed: 401');
  });

  it('reports login failure when status is not 200', async () => {
    const authManager = await getAuthManager();
    const { url } = await authManager.startLoginServer();
    const parsed = new URL(url);
    parsed.pathname = '/submit';

    const queue = [
      {
        status: 403,
        json: {},
        cookies: ['auth=token; Domain=vrchat.cloud; Path=/'],
      },
    ];

    globalThis.fetch = createMockFetch(queue, realFetch);

    const res = await realFetch(parsed.toString(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'username=test&password=secret',
    });

    const body = await res.text();
    expect(body).toContain('Login failed: 403');
    await authManager.init();
    expect(authManager.getStatus()).toEqual({ loggedIn: false });
    expect(await authManager.getCookieValue('auth')).toBeUndefined();
  });
});
