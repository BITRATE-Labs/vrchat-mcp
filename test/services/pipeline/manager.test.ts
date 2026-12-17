import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../../src/auth/index.js', () => ({
  authManager: {
    onStatusChange: vi.fn(),
    getStatus: vi.fn(),
    getCookieValue: vi.fn(),
  },
}));

vi.mock('../../../src/config/index.js', () => ({
  getConfig: vi.fn(() => ({
    pipeline: {
      enabled: false,
      url: 'wss://example.test',
      reconnectMs: 1000,
      userAgent: 'ua',
    },
  })),
}));

vi.mock('../../../src/infra/logger.js', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

const FakeWebSocket = vi.hoisted(() => {
  class WS {
    static instances: WS[] = [];
    url: string;
    options: unknown;
    onopen: (() => void) | null = null;
    onmessage: ((message: { data: unknown }) => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    onclose: (() => void) | null = null;
    close = vi.fn();

    constructor(url: string, options?: unknown) {
      this.url = url;
      this.options = options;
      WS.instances.push(this);
    }
  }
  return WS;
});
vi.mock('undici', () => ({ WebSocket: FakeWebSocket }));

import { authManager } from '../../../src/auth/index.js';
import { getConfig } from '../../../src/config/index.js';
import { logger } from '../../../src/infra/logger.js';
import { PipelineManager } from '../../../src/services/pipeline/manager.js';

const onStatusChangeSpy = vi.spyOn(authManager, 'onStatusChange');
const getStatusSpy = vi.spyOn(authManager, 'getStatus');
const getCookieValueSpy = vi.spyOn(authManager, 'getCookieValue');
const loggerInfoSpy = vi.spyOn(logger, 'info');
const loggerWarnSpy = vi.spyOn(logger, 'warn');

function configurePipeline({
  enabled = true,
  loggedIn = false,
  url = 'wss://example.test',
  reconnectMs = 1000,
  token,
}: {
  enabled?: boolean;
  loggedIn?: boolean;
  url?: string;
  reconnectMs?: number;
  token?: string;
}) {
  vi.mocked(getConfig, { partial: true }).mockReturnValue({
    pipeline: { enabled, url, reconnectMs, userAgent: 'ua' },
  });
  const unsubscribe = vi.fn();
  if (enabled) {
    onStatusChangeSpy.mockReturnValue(unsubscribe);
    getStatusSpy.mockReturnValue({ loggedIn });
    if (loggedIn) getCookieValueSpy.mockResolvedValue(token);
  }
  return unsubscribe;
}

describe('pipeline manager', () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  beforeEach(() => {
    onStatusChangeSpy.mockReset();
    getStatusSpy.mockReset();
    getCookieValueSpy.mockReset();
    vi.mocked(getConfig).mockReset();
    loggerInfoSpy.mockReset();
    loggerWarnSpy.mockReset();
    FakeWebSocket.instances = [];
  });

  it('does not start when disabled', () => {
    configurePipeline({ enabled: false });

    const manager = new PipelineManager();
    manager.start();

    expect(loggerInfoSpy).toHaveBeenCalledWith('Pipeline disabled via config.');
    expect(onStatusChangeSpy).not.toHaveBeenCalled();
  });

  it('subscribes to auth changes and stops cleanly when enabled', () => {
    const unsubscribe = configurePipeline({ loggedIn: false });

    const manager = new PipelineManager();
    manager.start();
    expect(onStatusChangeSpy).toHaveBeenCalled();

    manager.stop();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('warns when auth token missing', async () => {
    configurePipeline({ loggedIn: true, token: undefined });

    const manager = new PipelineManager();
    manager.start();

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(loggerWarnSpy).toHaveBeenCalledWith('Pipeline auth token missing; waiting for login.');
  });

  it('connects websocket and dispatches messages', async () => {
    configurePipeline({ loggedIn: true, token: 'token', url: 'wss://example.test/pipeline' });

    const manager = new PipelineManager();
    const listener = vi.fn();
    manager.onEvent(listener);
    manager.start();

    await new Promise((resolve) => setTimeout(resolve, 0));
    const socket = FakeWebSocket.instances[0];
    expect(socket).toBeTruthy();
    expect(socket.url).toContain('authToken=token');
    socket.onopen?.();
    expect(loggerInfoSpy).toHaveBeenCalledWith('Pipeline websocket connected.');

    socket.onmessage?.({
      data: JSON.stringify({ type: 'friend-online', content: { userId: 'usr_1' } }),
    });
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'friend-online', content: { userId: 'usr_1' } })
    );
  });

  it('reconnects after close when enabled', async () => {
    vi.useFakeTimers();
    configurePipeline({
      loggedIn: true,
      token: 'token',
      url: 'wss://example.test/pipeline',
      reconnectMs: 10,
    });

    const manager = new PipelineManager();
    manager.start();
    await Promise.resolve();
    expect(FakeWebSocket.instances).toHaveLength(1);

    FakeWebSocket.instances[0]?.onclose?.();
    vi.advanceTimersByTime(11);
    await Promise.resolve();
    expect(FakeWebSocket.instances.length).toBeGreaterThan(1);
  });
});
