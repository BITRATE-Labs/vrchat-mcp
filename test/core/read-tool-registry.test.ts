import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { z } from 'zod';
import { captureRegistry, registryConfig, registrySpec } from '../helpers/generated-registry.js';

const mockConfig = registryConfig();

vi.mock('../../src/core/generatedToolSkips.js', () => ({
  GENERATED_READ_SKIP_IDS: ['getHardSkipped'],
  GENERATED_WRITE_SKIP_IDS: [],
}));

vi.mock('../../src/config/index.js', () => ({
  getConfig: () => mockConfig,
}));
vi.mock('../../src/core/client.js', () => {
  class CallError extends Error {
    payload?: Record<string, unknown>;
  }
  return { CallError };
});

vi.mock('../../src/core/spec.js', () => ({
  getSpecIndex: () =>
    Promise.resolve(
      registrySpec([
        {
          operationId: 'getHardSkipped',
          method: 'GET',
          path: '/hard-skip',
          hasRequestBody: false,
          summary: 'Hard Skipped',
        },
        {
          operationId: 'getWidget',
          method: 'GET',
          path: '/widgets',
          hasRequestBody: false,
          summary: 'Get Widget',
        },
        {
          operationId: 'getWidgetUser',
          method: 'GET',
          path: '/users/{userId}',
          parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
          hasRequestBody: false,
          summary: 'Get Widget User',
        },
        {
          operationId: 'getUser',
          method: 'GET',
          path: '/curated-users/{userId}',
          hasRequestBody: false,
          summary: 'Get User',
        },
        {
          operationId: 'updateUser',
          method: 'POST',
          path: '/me',
          hasRequestBody: true,
          summary: 'Update User',
        },
      ])
    ),
}));
vi.mock('../../src/core/readTools.js', () => ({
  callReadOperation: vi.fn(),
}));

async function captureReadTools() {
  const { registerGeneratedReadTools } = await import('../../src/core/readToolRegistry.js');
  return captureRegistry((server) =>
    registerGeneratedReadTools(server, {
      readOptionsSchema: z.object({}),
      readOutputSchema: z.object({}),
      respond: () => ({ content: [], structuredContent: {} }),
    })
  );
}

describe('read tool registry', () => {
  beforeEach(() => {
    Object.assign(mockConfig, registryConfig());
    vi.resetModules();
  });

  afterEach(() => {
    Object.assign(mockConfig, registryConfig());
  });

  it('skips tools in skip list and only registers GET', async () => {
    const { count, registered } = await captureReadTools();

    expect(count).toBe(1);
    expect(registered).toEqual(['vrchat_read']);
  });

  it('uses compact params schema and leaves required params to runtime validation', async () => {
    const { schemas } = await captureReadTools();

    const schema = schemas.vrchat_read;
    expect(schema).toBeDefined();
    expect(schema?.safeParse({}).success).toBe(false);
    expect(schema?.safeParse({ operationId: 'getWidgetUser' }).success).toBe(true);
    expect(
      schema?.safeParse({ operationId: 'getWidgetUser', params: { userId: 'usr_123' } }).success
    ).toBe(true);
    expect(
      schema?.safeParse({ operationId: 'getWidgetUser', params: { unknown: 1 } }).success
    ).toBe(true);
    expect(schema?.safeParse({ params: 'bad' }).success).toBe(false);
  });

  it('can be disabled entirely', async () => {
    mockConfig.generatedReadTools = { enabled: false, operationIds: [] };
    const { count, registerTool } = await captureReadTools();

    expect(count).toBe(0);
    expect(registerTool).not.toHaveBeenCalled();
  });

  it('can be allowlisted by operationId', async () => {
    mockConfig.generatedReadTools = { enabled: true, operationIds: ['getWidgetUser'] };
    const { count, registered } = await captureReadTools();

    expect(count).toBe(1);
    expect(registered).toEqual(['vrchat_read']);
  });

  it('skips operations that have curated replacements even when allowlisted', async () => {
    mockConfig.generatedReadTools = { enabled: true, operationIds: ['getUser'] };
    const { count, registerTool } = await captureReadTools();

    expect(count).toBe(0);
    expect(registerTool).not.toHaveBeenCalled();
  });

  it('returns toolError when read operation throws', async () => {
    const { callReadOperation } = await import('../../src/core/readTools.js');
    vi.mocked(callReadOperation).mockRejectedValueOnce(new Error('boom'));

    const { handlers } = await captureReadTools();

    const response = await handlers.vrchat_read?.({ operationId: 'getWidget', params: {} });
    expect(callReadOperation).toHaveBeenCalledWith(
      'getWidget',
      {},
      expect.objectContaining({ includeMeta: undefined })
    );
    expect(response?.isError).toBe(true);
    expect(response?.content[0]?.text).toBe('boom');
  });
});
