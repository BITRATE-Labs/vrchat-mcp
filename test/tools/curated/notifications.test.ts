import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { FakeServer } from '../../helpers/fake-server.js';

vi.mock('../../../src/services/notifications/index.js', () => ({
  listRecentNotifications: vi.fn(),
  listNotificationsV2: vi.fn(),
}));

import { registerCuratedNotificationTools } from '../../../src/tools/curated/notifications.js';
import {
  listNotificationsV2,
  listRecentNotifications,
} from '../../../src/services/notifications/index.js';

describe('curated notification tools', () => {
  beforeEach(() => {
    vi.mocked(listRecentNotifications).mockReset();
    vi.mocked(listNotificationsV2).mockReset();
  });

  it('lists recent notifications', async () => {
    vi.mocked(listRecentNotifications).mockResolvedValue({
      notifications: [
        {
          id: 'not_1',
          type: 'invite',
          message: 'Invite',
          createdAt: '2025-12-22T00:00:00Z',
          senderUserId: 'usr_1',
          seen: false,
          details: { worldId: 'wrld_1' },
        },
      ],
      page: { pages: 1, items: 1, pageSize: 50, offsetStart: 0, truncated: false },
      truncated: false,
      stale: false,
      pageSize: 50,
      maxPages: 5,
    });
    const server = new FakeServer();
    registerCuratedNotificationTools(server as unknown as McpServer);
    const tool = server.tools.find((entry) => entry.name === 'vrchat_notifications_recent');
    const result = await tool!.handler({});

    expect(result).toMatchObject({
      structuredContent: {
        totalNotifications: 1,
        notifications: [
          {
            id: 'not_1',
            type: 'invite',
            message: 'Invite',
            createdAt: '2025-12-22T00:00:00Z',
            senderUserId: 'usr_1',
            seen: false,
            details: { worldId: 'wrld_1' },
          },
        ],
      },
    });
  });

  it('returns tool error on failure', async () => {
    vi.mocked(listRecentNotifications).mockRejectedValue(new Error('No access'));
    const server = new FakeServer();
    registerCuratedNotificationTools(server as unknown as McpServer);
    const tool = server.tools.find((entry) => entry.name === 'vrchat_notifications_recent');
    const result = await tool!.handler({});

    expect(result).toMatchObject({
      isError: true,
    });
    const content = (result as { content: { text?: string }[] }).content;
    expect(content[0]?.text).toContain('No access');
  });

  it('exposes a strict read-only V2 tool with one bounded page', async () => {
    const server = new McpServer({ name: 'notifications', version: '1' });
    registerCuratedNotificationTools(server);
    const client = new Client({ name: 'test', version: '1' });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    try {
      await server.connect(serverTransport);
      await client.connect(clientTransport);
      const name = 'vrchat_notifications_v2';
      const tools = await client.listTools();
      expect(tools.tools.find((entry) => entry.name === name)).toMatchObject({
        annotations: { readOnlyHint: true },
        inputSchema: { additionalProperties: false },
      });
      for (const args of [
        { limit: 0 },
        { limit: 101 },
        { limit: 1.5 },
        { offset: 1 },
        { maxPages: 2 },
      ]) {
        expect(await client.callTool({ name, arguments: args })).toMatchObject({ isError: true });
      }
      expect(listNotificationsV2).not.toHaveBeenCalled();

      const payload = {
        limit: 100,
        scanned: 1,
        totalNotifications: 1,
        limitReached: false,
        stale: true,
        notifications: [
          { id: 'n_1', type: 'event.announcement', groupId: 'grp_1', calendarId: 'cal_1' },
        ],
      };
      vi.mocked(listNotificationsV2).mockResolvedValueOnce(payload);
      const args = { type: 'event.announcement', limit: 100 };
      const result = await client.callTool({ name, arguments: args });
      expect(listNotificationsV2).toHaveBeenCalledExactlyOnceWith(args);
      expect(result.structuredContent).toEqual(payload);
      expect(result.content).toEqual([{ type: 'text', text: JSON.stringify(payload, null, 2) }]);

      vi.mocked(listNotificationsV2).mockRejectedValueOnce(new Error('No access'));
      expect(await client.callTool({ name, arguments: {} })).toMatchObject({
        isError: true,
        content: [{ type: 'text', text: 'No access' }],
      });
      expect(listRecentNotifications).not.toHaveBeenCalled();
    } finally {
      await client.close();
      await server.close();
    }
  });
});
