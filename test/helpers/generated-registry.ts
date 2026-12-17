import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { vi } from 'vitest';
import type { z } from 'zod';
import type { OperationDef } from '../../src/core/spec.js';
import { FakeServer } from './fake-server.js';

export function registryConfig() {
  return {
    generatedReadTools: { enabled: true, operationIds: [] as string[] },
    generatedWriteTools: { enabled: true, operationIds: [] as string[] },
    logging: { level: 'info' },
  };
}

type RegistryOperation = Pick<OperationDef, 'operationId' | 'method' | 'path' | 'hasRequestBody'> &
  Partial<OperationDef> & { summary: string };

export function registrySpec(definitions: RegistryOperation[]) {
  const paths: Record<string, Record<string, unknown>> = {};
  const operations = new Map<string, OperationDef>();
  const config: RegistryOperation = {
    operationId: 'getConfig',
    method: 'GET',
    path: '/config',
    hasRequestBody: false,
    summary: 'Get Config',
  };
  for (const { summary, ...operation } of [config, ...definitions]) {
    const { operationId, method, path } = operation;
    paths[path] ??= {};
    paths[path][method.toLowerCase()] = { operationId, summary };
    operations.set(operationId, { parameters: [], ...operation });
  }
  return { raw: { paths }, operations };
}

type Handler = (args: unknown) => Promise<{ isError?: boolean; content: { text?: string }[] }>;

export async function captureRegistry(register: (server: McpServer) => Promise<number>) {
  const server = new FakeServer();
  const registerTool = vi.spyOn(server, 'registerTool');
  const count = await register(server as unknown as McpServer);
  const registered = server.tools.map(({ name }) => name);
  const handlers: Record<string, Handler> = {};
  const schemas: Record<string, z.ZodType> = {};
  for (const { name, config, handler } of server.tools) {
    handlers[name] = handler as Handler;
    schemas[name] = config.inputSchema as z.ZodType;
  }
  return { count, registered, registerTool, handlers, schemas };
}
