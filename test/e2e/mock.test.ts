import { describe, expect, it } from 'vitest';
import { useMockMcp } from '../helpers/mock-mcp.js';

describe('mcp e2e (mock)', () => {
  const mock = useMockMcp({ allowWrites: false, userAgent: 'vrchat-mcp-e2e', timeout: 20000 });

  it('lists key curated tools', async () => {
    const res = await mock.client.listTools();
    const names = res.tools?.map((tool) => tool.name) ?? [];
    expect(names).toEqual(
      expect.arrayContaining(['vrchat_me', 'vrchat_friends_search', 'vrchat_friend_details'])
    );
  });

  it('returns current user profile', async () => {
    const res = await mock.client.callTool({ name: 'vrchat_me', arguments: {} });
    const structured = res.structuredContent as { user?: unknown; userId?: string };
    expect(structured.userId).toBe(mock.data.currentUser.id);
    expect(structured.user).toMatchObject({
      id: mock.data.currentUser.id,
      displayName: mock.data.currentUser.displayName,
      username: mock.data.currentUser.username,
      status: mock.data.currentUser.status,
      statusDescription: mock.data.currentUser.statusDescription,
      statusEmoji: mock.data.currentUser.statusEmoji,
    });
  });

  it('searches friends by name', async () => {
    const res = await mock.client.callTool({
      name: 'vrchat_friends_search',
      arguments: { query: 'nak' },
    });
    const structured = res.structuredContent as {
      totalFriends?: number;
      matches?: { displayName?: string }[];
    };
    expect(structured.totalFriends).toBe(mock.data.friends.length);
    expect(structured.matches?.[0]?.displayName).toBe('Nakk');
  });

  it('returns friend details', async () => {
    const res = await mock.client.callTool({
      name: 'vrchat_friend_details',
      arguments: { name: 'Nakk' },
    });
    const structured = res.structuredContent as {
      friend?: { displayName?: string };
      profile?: { id?: string };
      location?: { type?: string };
      world?: { name?: string };
    };
    const nakkUser = mock.data.users.find((user) => user.displayName === 'Nakk');
    expect(structured.friend?.displayName).toBe('Nakk');
    expect(structured.profile?.id).toBe(nakkUser?.id);
    expect(structured.location?.type).toBe('instance');
    expect(structured.world?.name).toBe('Mock World');
  });
});
