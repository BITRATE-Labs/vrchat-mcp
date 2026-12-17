import type { registerGeneratedWriteTools } from '../../src/core/writeToolRegistry.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { z } from 'zod';

import { captureRegistry, registryConfig, registrySpec } from '../helpers/generated-registry.js';

const mockConfig = registryConfig();
const invalidateByTagMock = vi.hoisted(() => vi.fn());

vi.mock('../../src/core/generatedToolSkips.js', () => ({
  GENERATED_READ_SKIP_IDS: [],
  GENERATED_WRITE_SKIP_IDS: ['updateUser'],
}));

vi.mock('../../src/config/index.js', () => ({
  getConfig: () => mockConfig,
}));

vi.mock('../../src/core/spec.js', () => ({
  getSpecIndex: () =>
    Promise.resolve(
      registrySpec([
        {
          operationId: 'createWidget',
          method: 'POST',
          path: '/widgets',
          hasRequestBody: true,
          requestBodySchema: {
            type: 'object',
            properties: { name: { type: 'string' } },
            required: ['name'],
          },
          requestBodyRequired: true,
          summary: 'Create Widget',
        },
        {
          operationId: 'deleteWidget',
          method: 'DELETE',
          path: '/widgets/{widgetId}',
          hasRequestBody: false,
          summary: 'Delete Widget',
        },
        {
          operationId: 'kickGroupMember',
          method: 'DELETE',
          path: '/groups/{groupId}/members/{userId}',
          hasRequestBody: false,
          summary: 'Kick Group Member',
        },
        {
          operationId: 'respondGroupJoinRequest',
          method: 'PUT',
          path: '/groups/{groupId}/requests/{userId}',
          hasRequestBody: true,
          summary: 'Respond to Join Request',
        },
        {
          operationId: 'updateUser',
          method: 'POST',
          path: '/me',
          hasRequestBody: true,
          summary: 'Update User',
        },
        {
          operationId: 'inviteUser',
          method: 'POST',
          path: '/invite/{userId}',
          hasRequestBody: true,
          summary: 'Invite User',
        },
      ])
    ),
}));

vi.mock('../../src/core/client.js', () => {
  class CallError extends Error {
    payload?: Record<string, unknown>;
  }
  return {
    CallError,
    callOperation: vi.fn(),
  };
});

vi.mock('../../src/services/cache.js', () => ({
  cacheManager: { invalidateByTag: invalidateByTagMock },
}));

function captureWriteTools(register: typeof registerGeneratedWriteTools) {
  return captureRegistry((server) =>
    register(server, {
      writeOptionsSchema: z.object({}),
      writeOutputSchema: z.object({}),
      respond: () => ({ content: [], structuredContent: {} }),
    })
  );
}

describe('write tool registry', () => {
  beforeEach(() => {
    Object.assign(mockConfig, registryConfig());
    invalidateByTagMock.mockReset();
    vi.resetModules();
  });

  afterEach(() => {
    Object.assign(mockConfig, registryConfig());
  });

  it.each([
    ['vrchat_write', 'createWidget'],
    ['vrchat_delete', 'deleteWidget'],
  ])('validates the preview flag before running %s', async (name, operationId) => {
    const { registerGeneratedWriteTools } = await import('../../src/core/writeToolRegistry.js');
    const { callOperation } = await import('../../src/core/client.js');
    const { GeneratedWriteToolOutputSchema, WriteOptionsSchema } =
      await import('../../src/schemas/write.js');
    const server = new McpServer({ name: 'test-server', version: '0' });
    const client = new Client({ name: 'test-client', version: '0' });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await registerGeneratedWriteTools(server, {
      writeOptionsSchema: WriteOptionsSchema,
      writeOutputSchema: GeneratedWriteToolOutputSchema,
      respond: (result) => ({ content: [], structuredContent: { ...result } }),
    });
    const operation = vi
      .mocked(callOperation)
      .mockClear()
      .mockResolvedValue({ url: 'test', dryRun: true });
    const args = { operationId, params: { widgetId: 'example' }, body: { name: 'Widget' } };

    try {
      await server.connect(serverTransport);
      await client.connect(clientTransport);
      for (const invalid of [
        { ...args, dryRun: true },
        { ...args, options: { dryrun: true } },
      ]) {
        expect((await client.callTool({ name, arguments: invalid })).isError).toBe(true);
        expect(operation).not.toHaveBeenCalled();
      }

      const request = { ...args, options: { dryRun: true } };
      const preview = await client.callTool({ name, arguments: request });
      expect(preview.structuredContent).toMatchObject({ dryRun: true });
      expect(operation).toHaveBeenCalledExactlyOnceWith(request);
    } finally {
      await client.close();
      await server.close();
    }
  });

  async function expectWriteNames(operationIds: string[], count: number, names: string[]) {
    mockConfig.generatedWriteTools = { enabled: true, operationIds };
    const { registerGeneratedWriteTools } = await import('../../src/core/writeToolRegistry.js');
    const result = await captureWriteTools(registerGeneratedWriteTools);
    expect(result.count).toBe(count);
    expect(result.registered).toEqual(names);
  }

  it('registers only generated write gaps when no operation allowlist is set', async () => {
    await expectWriteNames([], 2, ['vrchat_write', 'vrchat_delete']);
  });

  it('skips tools in skip list and only registers non-GET operations', async () => {
    await expectWriteNames(['createWidget', 'updateUser'], 1, ['vrchat_write']);
  });

  it('can be disabled entirely', async () => {
    mockConfig.generatedWriteTools = { enabled: false, operationIds: [] };
    const { registerGeneratedWriteTools } = await import('../../src/core/writeToolRegistry.js');
    const { count, registerTool } = await captureWriteTools(registerGeneratedWriteTools);

    expect(count).toBe(0);
    expect(registerTool).not.toHaveBeenCalled();
  });

  it('can be narrowed by operationId', async () => {
    await expectWriteNames(['createWidget'], 1, ['vrchat_write']);
  });

  it('skips operations that have curated replacements even when allowlisted', async () => {
    await expectWriteNames(['inviteUser'], 0, []);
  });

  it('returns toolError when write operation throws', async () => {
    mockConfig.generatedWriteTools = { enabled: true, operationIds: ['createWidget'] };
    const { registerGeneratedWriteTools } = await import('../../src/core/writeToolRegistry.js');
    const { callOperation } = await import('../../src/core/client.js');
    vi.mocked(callOperation).mockRejectedValueOnce(new Error('boom'));

    const { handlers } = await captureWriteTools(registerGeneratedWriteTools);

    const response = await handlers.vrchat_write?.({ operationId: 'createWidget', body: {} });
    expect(callOperation).toHaveBeenCalledWith({
      operationId: 'createWidget',
      params: {},
      body: {},
      options: undefined,
    });
    expect(response?.isError).toBe(true);
    expect(response?.content[0]?.text).toBe('boom');
  });

  it('invalidates group member caches after generated membership mutations', async () => {
    mockConfig.generatedWriteTools = {
      enabled: true,
      operationIds: ['kickGroupMember', 'respondGroupJoinRequest'],
    };
    const { registerGeneratedWriteTools } = await import('../../src/core/writeToolRegistry.js');
    const { callOperation } = await import('../../src/core/client.js');
    vi.mocked(callOperation).mockResolvedValueOnce({ data: { success: true }, url: 'test' });

    const { handlers } = await captureWriteTools(registerGeneratedWriteTools);

    await handlers.vrchat_delete?.({
      operationId: 'kickGroupMember',
      params: { groupId: 'grp_1', userId: 'usr_1' },
    });

    expect(invalidateByTagMock).toHaveBeenCalledWith('group-members:grp_1');

    vi.mocked(callOperation).mockResolvedValueOnce({ data: { success: true }, url: 'test' });
    await handlers.vrchat_write?.({
      operationId: 'respondGroupJoinRequest',
      params: { groupId: 'grp_1', userId: 'usr_2' },
      body: { action: 'accept' },
    });

    expect(invalidateByTagMock).toHaveBeenCalledTimes(2);
    expect(invalidateByTagMock).toHaveBeenLastCalledWith('group-members:grp_1');
  });

  it('uses compact body schema and leaves required bodies to runtime validation', async () => {
    mockConfig.generatedWriteTools = { enabled: true, operationIds: ['createWidget'] };
    const { registerGeneratedWriteTools } = await import('../../src/core/writeToolRegistry.js');
    const { schemas } = await captureWriteTools(registerGeneratedWriteTools);

    const schema = schemas.vrchat_write;
    expect(schema).toBeDefined();
    expect(schema?.safeParse({}).success).toBe(false);
    expect(schema?.safeParse({ operationId: 'createWidget' }).success).toBe(true);
    expect(
      schema?.safeParse({ operationId: 'createWidget', body: { name: 'Widget' } }).success
    ).toBe(true);
    expect(schema?.safeParse({ operationId: 'createWidget', body: 'raw' }).success).toBe(true);
    expect(schema?.safeParse({ params: 'bad' }).success).toBe(false);
  });
});
