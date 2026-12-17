import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export interface RegisteredTool {
  name: string;
  config: {
    description?: string;
    inputSchema?: unknown;
    outputSchema?: unknown;
    annotations?: unknown;
  };
  handler: (args: unknown) => unknown;
}

interface ResourceEntry {
  name: string;
  uri: string;
  metadata: unknown;
  read: (
    uri: URL,
    variables: Record<string, unknown>
  ) => ResourcePayload | Promise<ResourcePayload>;
}

interface ResourcePayload {
  contents: { text?: string }[];
}

export class FakeServer {
  resources: ResourceEntry[] = [];

  registerResource(
    name: string,
    template: { uriTemplate: { toString(): string } },
    metadata: unknown,
    read: ResourceEntry['read']
  ) {
    this.resources.push({ name, uri: template.uriTemplate.toString(), metadata, read });
  }

  tools: RegisteredTool[] = [];

  registerTool(
    name: string,
    config: {
      description?: string;
      inputSchema?: unknown;
      outputSchema?: unknown;
      annotations?: unknown;
    },
    handler: (args: unknown) => unknown
  ) {
    this.tools.push({ name, config, handler });
  }
}

export function registeredTool(register: (server: McpServer) => void, name: string) {
  const server = new FakeServer();
  register(server as unknown as McpServer);
  return server.tools.find((entry) => entry.name === name);
}

export function registeredResource(register: (server: McpServer) => void) {
  const server = new FakeServer();
  register(server as unknown as McpServer);
  return server.resources[0];
}
