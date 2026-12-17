import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import {
  getCuratedReadToolName,
  getCuratedWriteToolName,
} from '../../src/core/generatedToolOverrides.js';
import {
  GENERATED_READ_SKIP_IDS,
  GENERATED_WRITE_SKIP_IDS,
} from '../../src/core/generatedToolSkips.js';
import { createMockServer, type MockServer } from '../helpers/mock-server.js';
import { createMcpHarness, type McpHarness } from '../helpers/mcp-harness.js';
import { useMockEnvironment } from '../helpers/mock-environment.js';

const SPEC_PATH = fileURLToPath(new URL('../fixtures/spec.yaml', import.meta.url));

interface SpecParameter {
  name?: string;
  required?: boolean;
  $ref?: string;
}

interface SpecOperation {
  operationId?: string;
  parameters?: SpecParameter[];
  requestBody?: { required?: boolean };
}

interface Spec {
  paths: Record<string, Record<string, SpecOperation>>;
  components?: {
    parameters?: Record<string, SpecParameter>;
  };
}

describe('mcp e2e (mock generated tools)', () => {
  const environment = useMockEnvironment();
  let server: MockServer | null = null;
  let harness: McpHarness | null = null;
  let spec: Spec | null = null;

  beforeAll(async () => {
    server = await createMockServer({ specPath: SPEC_PATH });
    const raw = await readFile(SPEC_PATH, 'utf8');
    spec = YAML.parse(raw) as Spec;
    harness = await createMcpHarness({
      env: {
        ...environment(),
        VRCHAT_MCP_API_BASE: server.baseUrl,
        VRCHAT_MCP_SPEC_URL: SPEC_PATH,
        VRCHAT_MCP_USER_AGENT: 'vrchat-mcp-e2e',
        VRCHAT_MCP_ALLOW_WRITES: 'true',
        VRCHAT_MCP_DISABLE_GENERATED_READ_TOOLS: 'false',
        VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS: 'false',
      },
    });
  }, 20000);

  afterAll(async () => {
    if (harness) await harness.close();
    if (server) await server.close();
  }, 20000);

  function fixtureUserId(data: MockServer['data'], operationId?: string): string {
    if (operationId === 'getGroupMember') {
      const groupId = Object.keys(data.groupMembers ?? {})[0];
      const member = groupId ? data.groupMembers[groupId]?.[0] : undefined;
      if (typeof member?.userId === 'string' && member.userId) return member.userId;
    }
    if (operationId === 'getInviteMessage' || operationId === 'getInviteMessages') {
      const inviteUserId = data.inviteMessages[0]?.userId;
      if (typeof inviteUserId === 'string' && inviteUserId) return inviteUserId;
    }
    return data.users[0].id;
  }

  function fixtureCalendarId(data: MockServer['data']): string {
    const groupId = data.groups[0]?.id ?? Object.keys(data.calendarGroupEvents)[0];
    const groupEvents = groupId ? data.calendarGroupEvents[groupId] : undefined;
    const eventId = groupEvents?.[0]?.id ?? data.calendarEvents[0]?.id;
    if (eventId) return eventId;
    throw new Error('Missing fixture for required param: calendarId');
  }

  function fixtureGroupId(data: MockServer['data']): string {
    const groupId = data.groups[0]?.id;
    if (groupId) return groupId;
    throw new Error('Missing fixture for required param: groupId');
  }

  function getParamValue(name: string, operationId?: string): string | number {
    const data = server!.data;
    const fixtures: Record<string, () => string | number> = {
      userId: () => fixtureUserId(data, operationId),
      username: () => {
        const { username, displayName } = data.users[0];
        return typeof username === 'string' ? username : displayName;
      },
      worldId: () => data.worlds[0].id,
      instanceId: () => Object.keys(data.instances)[0].split(':')[1] ?? 'inst_1',
      shortName: () => Object.keys(data.instancesByShortName)[0],
      groupId: () => fixtureGroupId(data),
      notificationId: () => data.notifications[0].id,
      avatarId: () => data.avatars[0].id,
      calendarId: () => fixtureCalendarId(data),
      searchTerm: () => 'Event',
      search: () => 'Mock',
      messageType: () => data.inviteMessages[0].messageType,
      slot: () => data.inviteMessages[0].slot,
    };
    if (!Object.prototype.hasOwnProperty.call(fixtures, name)) {
      throw new Error(`Missing fixture for required param: ${name}`);
    }
    return fixtures[name]();
  }

  function resolveParam(param: SpecParameter): SpecParameter {
    if (param.$ref && spec?.components?.parameters) {
      const key = String(param.$ref).split('/').pop() ?? '';
      return spec.components.parameters[key] ?? {};
    }
    return param;
  }

  function buildParams(
    params: SpecParameter[] | undefined,
    operationId?: string
  ): Record<string, unknown> {
    const args: Record<string, unknown> = {};
    for (const param of params ?? []) {
      const resolved = resolveParam(param);
      const name = resolved.name;
      if (!name) continue;
      if (resolved.required) {
        args[name] = getParamValue(name, operationId);
      }
    }
    return args;
  }

  function buildWriteBody(requestBody?: SpecOperation['requestBody']): unknown {
    return requestBody?.required ? {} : undefined;
  }

  function operationsFor(kind: 'read' | 'write') {
    const skip = new Set(kind === 'read' ? GENERATED_READ_SKIP_IDS : GENERATED_WRITE_SKIP_IDS);
    const curated = kind === 'read' ? getCuratedReadToolName : getCuratedWriteToolName;
    const operations = [];
    for (const item of Object.values(spec!.paths)) {
      for (const [method, op] of Object.entries(item)) {
        const isRead = method.toLowerCase() === 'get';
        if (isRead !== (kind === 'read') || !op.operationId) continue;
        if (curated(op.operationId) || skip.has(op.operationId)) continue;
        operations.push({ ...op, operationId: op.operationId, method: method.toLowerCase() });
      }
    }
    return operations;
  }

  async function invoke(kind: 'read' | 'write', name: string, args: Record<string, unknown>) {
    try {
      const result = await harness!.client.callTool({ name, arguments: args });
      const structured = result as {
        isError?: boolean;
        structuredContent?: { data?: unknown; error?: string };
      };
      if (structured.isError) throw new Error(structured.structuredContent?.error ?? 'unknown');
      expect(structured.structuredContent?.data).toBeDefined();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`Generated ${kind} operation ${String(args.operationId)} failed: ${message}`);
    }
  }

  for (const { title, kind } of [
    { title: 'invokes every generated read tool for GET operations', kind: 'read' },
    { title: 'invokes every generated write tool for non-GET operations', kind: 'write' },
  ] as const) {
    it(title, async () => {
      const listed = await harness!.client.listTools();
      const available = new Set((listed.tools ?? []).map((tool) => tool.name));
      const tool = kind === 'read' ? 'vrchat_read' : 'vrchat_write';
      expect(available.has(tool)).toBe(true);
      for (const op of operationsFor(kind)) {
        const params = buildParams(op.parameters, op.operationId);
        const body = kind === 'write' ? buildWriteBody(op.requestBody) : undefined;
        const name = op.method === 'delete' ? 'vrchat_delete' : tool;
        expect(available.has(name)).toBe(true);
        await invoke(kind, name, {
          operationId: op.operationId,
          ...(Object.keys(params).length ? { params } : {}),
          ...(body !== undefined ? { body } : {}),
        });
      }
    });
  }
});
