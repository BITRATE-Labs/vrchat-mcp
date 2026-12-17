import { afterAll, beforeAll } from 'vitest';
import { createMockServer, type MockServer } from './mock-server.js';
import { createMcpHarness, type McpHarness } from './mcp-harness.js';
import { resolveSpecPath } from './spec-path.js';
import { useMockEnvironment } from './mock-environment.js';

interface MockMcpOptions {
  allowWrites: boolean;
  userAgent: string;
  timeout: number;
  logStderr?: boolean;
}

export function useMockMcp(options: MockMcpOptions) {
  const environment = useMockEnvironment();
  let server: MockServer;
  let harness: McpHarness;

  beforeAll(async () => {
    server = await createMockServer();
    harness = await createMcpHarness({
      env: {
        ...environment(),
        VRCHAT_MCP_API_BASE: server.baseUrl,
        VRCHAT_MCP_SPEC_URL: resolveSpecPath(import.meta.url),
        VRCHAT_MCP_USER_AGENT: options.userAgent,
        VRCHAT_MCP_ALLOW_WRITES: String(options.allowWrites),
      },
      logStderr: options.logStderr,
    });
  }, options.timeout);

  afterAll(async () => {
    try {
      await harness?.close();
    } finally {
      await server?.close();
    }
  }, options.timeout);

  return {
    get harness() {
      return harness;
    },
    get client() {
      return harness.client;
    },
    get data() {
      return server.data;
    },
  };
}

export const EVAL_TIMEOUT_MS = 120_000;

export function useMockEval(options: { allowWrites: boolean; debug?: boolean }) {
  return useMockMcp({
    allowWrites: options.allowWrites,
    userAgent: 'vrchat-mcp-evals',
    timeout: EVAL_TIMEOUT_MS,
    logStderr: options.debug ?? false,
  });
}
