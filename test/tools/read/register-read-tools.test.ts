import { describe, it, expect } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { useTestSpec } from '../../helpers/fixture-spec.js';
import { FakeServer } from '../../helpers/fake-server.js';
import { registerSystemReadTools } from '../../../src/tools/read/system.js';

describe('read tool registration modules', () => {
  useTestSpec();

  it('registers expected read tools', () => {
    const server = new FakeServer();
    const cast = server as unknown as McpServer;

    registerSystemReadTools(cast);

    const names = server.tools.map((tool) => tool.name);
    const required = [
      'vrchat_config_get',
      'vrchat_operations',
      'vrchat_operation_details',
      'vrchat_system_time',
    ];

    for (const name of required) {
      expect(names).toContain(name);
    }
  });

  it('returns operation details from the support tool', async () => {
    const server = new FakeServer();
    registerSystemReadTools(server as unknown as McpServer);

    const tool = server.tools.find((entry) => entry.name === 'vrchat_operation_details');
    expect(tool).toBeDefined();

    const response = (await Promise.resolve(tool!.handler({ operationId: 'getUser' }))) as {
      structuredContent?: { path?: string; parameters?: unknown[] };
    };

    expect(response.structuredContent?.path).toBe('/users/{userId}');
    expect(response.structuredContent?.generatedToolStatus).toBe('curated_replacement');
    expect(response.structuredContent?.parameters).toEqual([
      expect.objectContaining({ name: 'userId', in: 'path', required: true }),
    ]);
  });

  it('lists generated operation availability from the support tool', async () => {
    const server = new FakeServer();
    registerSystemReadTools(server as unknown as McpServer);

    const tool = server.tools.find((entry) => entry.name === 'vrchat_operations');
    expect(tool).toBeDefined();

    const response = (await Promise.resolve(
      tool!.handler({ kind: 'read', query: 'searchUsers' })
    )) as {
      structuredContent?: { total?: number; operations?: { operationId?: string }[] };
    };

    expect(response.structuredContent?.total).toBe(1);
    expect(response.structuredContent?.operations?.[0]?.operationId).toBe('searchUsers');
  });
});
