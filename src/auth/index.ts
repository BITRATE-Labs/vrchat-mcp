import { CookieJar } from 'tough-cookie';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { URL } from 'node:url';
import { getConfig } from '../config/index.js';
import { logger } from '../infra/logger.js';
import { cacheManager } from '../services/cache.js';
import { getCookieStore } from './cookieStore.js';

const MAX_LOGIN_BODY_BYTES = 16 * 1024;

const AUTH_ORIGIN = 'https://api.vrchat.cloud';
type FactorKind = 'totp' | 'emailOtp';

export interface AuthStatus extends Record<string, unknown> {
  loggedIn: boolean;
  pendingTwoFactor?: FactorKind;
}

interface LoginAttempt {
  jar: CookieJar;
  factor?: FactorKind;
}

class AuthError extends Error {
  constructor(
    message: string,
    readonly kind?: FactorKind
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

class BodyTooLargeError extends Error {
  constructor() {
    super('Login request body is too large.');
    this.name = 'BodyTooLargeError';
  }
}

interface LoginSubmission {
  usernameInput: string;
  passwordInput: string;
  totp?: string;
  emailOtp?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function cleanInput(value: string | null): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed;
}

function parseLoginSubmission(params: URLSearchParams): LoginSubmission {
  const usernameInput = params.get('username') ?? '';
  const passwordInput = params.get('password') ?? '';
  const factorKind = params.get('factorKind') ?? '';
  const code = cleanInput(params.get('code'));
  const directTotp = cleanInput(params.get('totp'));
  const directEmailOtp = cleanInput(params.get('emailOtp'));
  return {
    usernameInput,
    passwordInput,
    totp: directTotp ?? (factorKind === 'totp' ? code : undefined),
    emailOtp: directEmailOtp ?? (factorKind === 'emailOtp' ? code : undefined),
  };
}

function loginUserAgent(): string {
  return getConfig().api.userAgent;
}

function isAllowedLoopbackHost(host: string, expectedPort: number): boolean {
  let parsed: URL;
  try {
    parsed = new URL(`http://${host}`);
  } catch {
    return false;
  }
  if (
    host.includes('@') ||
    parsed.username.length > 0 ||
    parsed.password.length > 0 ||
    parsed.pathname !== '/' ||
    parsed.search ||
    parsed.hash
  ) {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();
  const port = Number(parsed.port || '80');
  return (
    port === expectedPort &&
    (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]')
  );
}

function isAllowedLoopbackOrigin(origin: string, expectedPort: number): boolean {
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }
  if (
    origin.includes('@') ||
    parsed.username.length > 0 ||
    parsed.password.length > 0 ||
    parsed.pathname !== '/' ||
    parsed.search ||
    parsed.hash
  ) {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();
  const port = Number(parsed.port || '80');
  return (
    parsed.protocol === 'http:' &&
    port === expectedPort &&
    (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]')
  );
}

async function hasAuthCookie(jar: CookieJar): Promise<boolean> {
  const cookies = await jar.getCookies(AUTH_ORIGIN);
  return cookies.some((cookie) => cookie.key === 'auth' && cookie.value.length > 0);
}

async function applyCookies(jar: CookieJar, url: string, headers: string[]): Promise<void> {
  for (const header of headers) await jar.setCookie(header, url);
}

// Keep the challenge separate from both the API client and durable storage.
// Verification uses the original auth cookie, so we never retain a password.
async function beginLogin(username: string, password: string): Promise<LoginAttempt> {
  // VRChat requires separate URL encoding before joining the fields for Basic auth.
  const basic = Buffer.from(
    `${encodeURIComponent(username)}:${encodeURIComponent(password)}`
  ).toString('base64');
  const response = await fetch(`${AUTH_ORIGIN}/api/1/auth/user`, {
    method: 'GET',
    headers: { authorization: `Basic ${basic}`, 'user-agent': loginUserAgent() },
  });
  if (response.status !== 200) throw new AuthError(`Login failed: ${response.status}`);

  const body = await response.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AuthError('VRChat returned an unreadable login response.');
  }
  const factors = 'requiresTwoFactorAuth' in body ? body.requiresTwoFactorAuth : [];
  if (!Array.isArray(factors)) throw new AuthError('Unexpected verification request.');
  const jar = new CookieJar();
  await applyCookies(jar, AUTH_ORIGIN, response.headers.getSetCookie());
  if (!(await hasAuthCookie(jar))) throw new AuthError('VRChat did not return a session cookie.');
  if (factors.length === 0) return { jar };
  if (factors.includes('totp')) return { jar, factor: 'totp' };
  if (factors.includes('emailOtp')) return { jar, factor: 'emailOtp' };
  throw new AuthError('VRChat requested an unsupported verification method.');
}

async function verifyCode(jar: CookieJar, factor: FactorKind, code: string): Promise<void> {
  const response = await fetch(
    `${AUTH_ORIGIN}/api/1/auth/twofactorauth/${factor.toLowerCase()}/verify`,
    {
      method: 'POST',
      headers: {
        cookie: await jar.getCookieString(AUTH_ORIGIN),
        'content-type': 'application/json',
        'user-agent': loginUserAgent(),
      },
      body: JSON.stringify({ code }),
    }
  );
  if (response.status !== 200) {
    const label = factor === 'totp' ? 'TOTP' : 'Email OTP';
    throw new AuthError(`${label} verify failed: ${response.status}`, factor);
  }
  const body = await response.json().catch(() => null);
  if (!body || typeof body !== 'object' || !('verified' in body) || body.verified !== true) {
    throw new AuthError('VRChat did not verify the code.', factor);
  }
  await applyCookies(jar, AUTH_ORIGIN, response.headers.getSetCookie());
  if (!(await hasAuthCookie(jar))) throw new AuthError('Session expired. Start a new login.');
}

class AuthManager {
  private jar = new CookieJar();
  private server: ReturnType<typeof createServer> | null = null;
  private serverToken: string | null = null;
  private port: number | null = null;
  private loggedIn = false;
  private pending: LoginAttempt | null = null;
  private store = getCookieStore();
  private events = new EventEmitter();
  private loginQueue: Promise<unknown> = Promise.resolve();

  /**
   * Runs headless and browser logins one at a time, so each login's jar, flags, persist, and
   * status emit land together. The queue advances whether a login resolves or rejects.
   */
  private serializeLogin<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.loginQueue.then(fn, fn);
    this.loginQueue = run.catch(() => undefined);
    return run;
  }

  async init() {
    const loaded = await this.store.load();
    if (loaded) {
      this.replaceSession(loaded);
      this.loggedIn = await hasAuthCookie(this.jar);
    }
    this.emitStatus();
  }

  private replaceSession(jar: CookieJar) {
    this.jar = jar;
    cacheManager.invalidateAll();
  }

  getCookieHeader(url: string): Promise<string> {
    return this.jar.getCookieString(url);
  }

  async getCookieValue(
    name: string,
    url = 'https://api.vrchat.cloud'
  ): Promise<string | undefined> {
    const cookies = await this.jar.getCookies(url);
    const match = cookies.find((cookie) => cookie.key === name);
    return match?.value;
  }

  async setCookiesFromResponse(url: string, setCookieHeaders: string[]) {
    await applyCookies(this.jar, url, setCookieHeaders);
    await this.persist();
  }

  getStatus(): AuthStatus {
    if (this.pending?.factor) return { loggedIn: false, pendingTwoFactor: this.pending.factor };
    return { loggedIn: this.loggedIn };
  }

  onStatusChange(listener: (status: AuthStatus) => void): () => void {
    this.events.on('status', listener);
    return () => this.events.off('status', listener);
  }

  private emitStatus() {
    this.events.emit('status', this.getStatus());
  }

  private async resetLogin() {
    this.loggedIn = false;
    this.replaceSession(new CookieJar());
    this.pending = null;
    await this.store.clear();
    this.emitStatus();
  }

  async logout() {
    this.server?.close();
    this.server = null;
    this.serverToken = null;
    this.port = null;
    await this.serializeLogin(() => this.resetLogin());
  }

  private async completeLogin(jar: CookieJar) {
    this.replaceSession(jar);
    this.pending = null;
    this.loggedIn = true;
    await this.persist();
    this.emitStatus();
  }

  /** Non-interactive login used by automatic re-login (see autoLogin.ts). */
  loginHeadless(username: string, password: string, totp: string): Promise<void> {
    return this.serializeLogin(async () => {
      // A browser challenge can begin while this request waits in the queue.
      if (this.pending) throw new AuthError('Finish browser verification before automatic login.');
      try {
        const { jar, factor } = await beginLogin(username, password);
        if (factor === 'emailOtp') throw new AuthError('Email verification required.', factor);
        if (factor) await verifyCode(jar, factor, totp);
        await this.completeLogin(jar);
      } catch (err) {
        this.loggedIn = false;
        this.emitStatus();
        throw err;
      }
    });
  }

  async startLoginServer(): Promise<{ url: string; token: string }> {
    if (this.server) {
      return {
        url: `http://127.0.0.1:${this.port}/?token=${encodeURIComponent(this.serverToken!)}`,
        token: this.serverToken!,
      };
    }
    const token = randomBytes(16).toString('hex');
    this.serverToken = token;

    this.server = createServer((req, res) => {
      res.setHeader('cache-control', 'no-store');
      this.handleRequest(req, res).catch((err) => {
        logger.error('auth server error', { message: (err as Error).message });
        res.statusCode = 500;
        res.end('Internal server error');
      });
    });

    await new Promise<void>((resolve) => {
      this.server!.listen(0, '127.0.0.1', () => resolve());
    });
    const address = this.server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    this.port = port;
    return { url: `http://127.0.0.1:${port}/?token=${encodeURIComponent(token)}`, token };
  }

  private async parseBody(req: IncomingMessage): Promise<URLSearchParams> {
    const chunks: Buffer[] = [];
    let total = 0;
    for await (const chunk of req) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > MAX_LOGIN_BODY_BYTES) {
        req.resume();
        throw new BodyTooLargeError();
      }
      chunks.push(buf);
    }
    const body = Buffer.concat(chunks).toString('utf8');
    return new URLSearchParams(body);
  }

  private loginInstructions(stage: 'initial' | 'totp' | 'emailOtp') {
    const showOtp = stage === 'totp' || stage === 'emailOtp';
    const codeLabel = stage === 'emailOtp' ? 'Email verification code' : 'Authenticator code';
    const codeHelp =
      stage === 'emailOtp'
        ? 'Check your VRChat account email for the one-time code.'
        : 'Open your authenticator app and enter the current six-digit code.';
    return { showOtp, codeLabel, codeHelp };
  }

  private renderForm(
    res: ServerResponse,
    token: string,
    options: {
      error?: string;
      notice?: string;
      stage?: 'initial' | 'totp' | 'emailOtp';
      usernameHint?: string;
    } = {}
  ) {
    const stage = options.stage ?? 'initial';
    const { showOtp, codeLabel, codeHelp } = this.loginInstructions(stage);
    const usernameHint = options.usernameHint ? escapeHtml(options.usernameHint) : '';
    const error = options.error ? escapeHtml(options.error) : undefined;
    const notice = options.notice ? escapeHtml(options.notice) : undefined;
    const encodedToken = encodeURIComponent(token);
    const actionsClass = showOtp ? 'actions two' : 'actions';
    this.renderPage(
      res,
      `<div class="brand"><h1>VRChat MCP Login</h1></div>
      ${error ? `<p class="error">${error}</p>` : ''}
      ${notice ? `<p class="notice">${notice}</p>` : ''}
      ${
        showOtp
          ? `<p>2FA is required${usernameHint ? ` for <span class="account">${usernameHint}</span>` : ''}. ${codeHelp}</p>`
          : '<p>Sign in to VRChat to let the MCP server make authenticated requests on your behalf.</p>'
      }
      <form method="POST" action="/submit?token=${encodedToken}">
        ${
          showOtp
            ? `<input type="hidden" name="factorKind" value="${stage}" /><label>${codeLabel}<input name="code" inputmode="numeric" autocomplete="one-time-code" required autofocus /></label>`
            : '<label>Username or email<input name="username" autocomplete="username" required autofocus /></label><label>Password<input name="password" type="password" autocomplete="current-password" required /></label>'
        }
        <div class="${actionsClass}">
          <button type="submit">${showOtp ? 'Verify' : 'Login'}</button>
          ${showOtp ? `<a class="link-button" href="/reset?token=${encodedToken}">Use another account</a>` : ''}
        </div>
      </form>`
    );
  }

  private renderSuccess(res: ServerResponse) {
    this.renderPage(
      res,
      `<div class="brand"><h1>Login successful</h1></div>
      <p class="notice">You're logged in.</p>
      <p>You can close this window and return to your MCP client.</p>`
    );
  }

  private renderPage(res: ServerResponse, body: string) {
    res.setHeader('content-type', 'text/html; charset=utf-8');
    // 'no-referrer' makes browsers send `Origin: null` on the login form POST
    // (Fetch: append-a-request-Origin-header), which our own origin check rejects.
    // 'same-origin' keeps the token out of cross-origin Referers and preserves Origin.
    res.setHeader('referrer-policy', 'same-origin');
    res.setHeader('x-frame-options', 'DENY');
    res.setHeader(
      'content-security-policy',
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
    );
    res.end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>VRChat MCP Login</title>
    <style>
      :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      * { box-sizing: border-box; }
      body { min-height: 100vh; margin: 0; display: grid; place-items: center; background: radial-gradient(circle at top left, #4f46e5 0, transparent 30%), linear-gradient(135deg, #0f172a, #111827 55%, #020617); color: #e5e7eb; }
      main { width: min(440px, calc(100vw - 32px)); padding: 32px; border: 1px solid rgba(148, 163, 184, 0.24); border-radius: 24px; background: rgba(15, 23, 42, 0.86); box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45); backdrop-filter: blur(16px); }
      .brand { margin-bottom: 24px; }
      h1 { margin: 0; font-size: 1.45rem; line-height: 1.2; }
      p { color: #aebbd0; line-height: 1.5; }
      .error { padding: 12px 14px; border: 1px solid rgba(248, 113, 113, 0.45); border-radius: 14px; background: rgba(127, 29, 29, 0.35); color: #fecaca; }
      .notice { padding: 12px 14px; border: 1px solid rgba(103, 232, 249, 0.36); border-radius: 14px; background: rgba(8, 47, 73, 0.35); color: #cffafe; }
      label { display: grid; gap: 8px; margin: 16px 0; color: #dbeafe; font-weight: 650; }
      input { width: 100%; border: 1px solid rgba(148, 163, 184, 0.36); border-radius: 14px; padding: 12px 14px; background: rgba(2, 6, 23, 0.74); color: #f8fafc; font-size: 1rem; }
      input:focus { outline: 2px solid #22d3ee; outline-offset: 2px; }
      .actions { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 22px; }
      .actions.two { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      button, .link-button { min-height: 52px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 16px; padding: 0 18px; background: #67e8f9; color: #082f49; font-weight: 800; line-height: 1.15; text-align: center; cursor: pointer; text-decoration: none; }
      .link-button { background: rgba(148, 163, 184, 0.18); color: #dbeafe; }
      .hint { margin: 0; font-size: 0.92rem; }
      .account { color: #f8fafc; font-weight: 800; }
      @media (max-width: 520px) { main { padding: 24px; } .actions.two { grid-template-columns: 1fr; } }
    </style>
  </head>
  <body>
    <main>
      ${body}
    </main>
  </body>
</html>`);
  }

  private getValidatedRequestContext(
    req: IncomingMessage,
    res: ServerResponse
  ): { urlObj: URL; token: string } | null {
    if (!this.serverToken || !this.port) {
      res.statusCode = 503;
      res.end('Auth server not ready');
      return null;
    }

    const host = req.headers.host;
    if (!host || !isAllowedLoopbackHost(host, this.port)) {
      res.statusCode = 403;
      res.end('Invalid host');
      return null;
    }

    const origin = req.headers.origin;
    if (origin && !isAllowedLoopbackOrigin(origin, this.port)) {
      res.statusCode = 403;
      const detail = origin === 'null' ? 'The browser sent a null origin. ' : '';
      res.end(
        `Invalid origin. ${detail}Open the original login link in a browser at http://127.0.0.1:${this.port}. If forwarding, use the same local port.`
      );
      return null;
    }

    const urlObj = new URL(req.url ?? '/', `http://127.0.0.1:${this.port}`);
    const token = urlObj.searchParams.get('token');
    if (!token || token !== this.serverToken) {
      res.statusCode = 403;
      res.end('Invalid token');
      return null;
    }

    return { urlObj, token };
  }

  private async browserLoginAttempt(submission: LoginSubmission): Promise<LoginAttempt> {
    const { usernameInput, passwordInput } = submission;
    if (!usernameInput && !passwordInput) {
      if (this.pending) return this.pending;
      if (submission.totp || submission.emailOtp) {
        throw new AuthError(
          'Start a new login and keep the same MCP server running until verification finishes.'
        );
      }
    }
    if (!usernameInput || !passwordInput) {
      throw new AuthError('Username and password are required.');
    }
    if (this.loggedIn) await this.resetLogin();
    this.pending = null;
    return beginLogin(usernameInput, passwordInput);
  }

  private async handleSubmit(req: IncomingMessage, res: ServerResponse, token: string) {
    const submission = parseLoginSubmission(await this.parseBody(req));
    await this.serializeLogin(async () => {
      if (token !== this.serverToken) {
        res.statusCode = 403;
        res.end('Invalid token');
        return;
      }
      try {
        const attempt = await this.browserLoginAttempt(submission);
        const { jar, factor } = attempt;
        if (factor) {
          this.pending = attempt;
          const code = submission[factor];
          if (!code) {
            this.emitStatus();
            this.renderForm(res, token, {
              notice:
                factor === 'emailOtp'
                  ? 'Email verification required'
                  : 'Authenticator code required',
              stage: factor,
              usernameHint: submission.usernameInput,
            });
            return;
          }
          await verifyCode(jar, factor, code);
        }
        await this.completeLogin(jar);
        this.renderSuccess(res);
      } catch (err) {
        if (!(err instanceof AuthError && err.kind)) this.pending = null;
        this.emitStatus();
        this.renderForm(res, token, {
          stage: this.pending?.factor,
          error:
            err instanceof AuthError ? err.message : 'Could not complete login. Please try again.',
        });
      }
    });
  }

  private async handleRequest(req: IncomingMessage, res: ServerResponse) {
    const context = this.getValidatedRequestContext(req, res);
    if (!context) return;
    const { urlObj, token } = context;

    if (req.method === 'GET' && urlObj.pathname === '/') {
      this.renderForm(res, token, { stage: this.pending?.factor });
      return;
    }

    if (req.method === 'GET' && urlObj.pathname === '/reset') {
      await this.serializeLogin(() => this.resetLogin());
      this.renderForm(res, token);
      return;
    }

    if (req.method === 'POST' && urlObj.pathname === '/submit') {
      try {
        await this.handleSubmit(req, res, token);
      } catch (err) {
        if (err instanceof BodyTooLargeError) {
          res.statusCode = 413;
          res.setHeader('Connection', 'close');
          res.end('Request body too large');
          return;
        }
        throw err;
      }
      return;
    }

    res.statusCode = 404;
    res.end('Not found');
  }

  private async persist() {
    try {
      await this.store.save(this.jar);
    } catch (err) {
      logger.warn('Failed to persist cookies', { message: (err as Error).message });
    }
  }
}

export const authManager = new AuthManager();
