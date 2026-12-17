import { describe, it, expect, vi } from 'vitest';
import { registeredResource } from '../helpers/fake-server.js';
import { registerFriendsSnapshotResource } from '../../src/resources/friendsSnapshot.js';
import { fetchFriendsWithMeta } from '../../src/services/friends/fetch.js';

vi.mock('../../src/services/friends/fetch.js', () => ({
  fetchFriendsWithMeta: vi.fn(),
}));

describe('friends snapshot resource', () => {
  it('reads friends snapshot with query overrides', async () => {
    vi.mocked(fetchFriendsWithMeta).mockResolvedValue({
      friends: [{ id: 'u1' }],
      meta: { segments: [], truncated: false, total: 1, stale: false },
    });

    const resource = registeredResource(registerFriendsSnapshotResource);
    const uri = new URL('vrchat://friends/snapshot?includeOffline=false&pageSize=50&maxPages=2');
    const result = await resource.read(uri, {});
    const rawPayload: unknown = JSON.parse(result.contents[0]?.text ?? '{}');
    if (!rawPayload || typeof rawPayload !== 'object') {
      throw new Error('Invalid payload');
    }
    const payload = rawPayload as {
      includeOffline: boolean;
      pageSize: number;
      maxPages: number;
      totalFriends: number;
    };

    expect(fetchFriendsWithMeta).toHaveBeenCalledWith({
      includeOffline: false,
      pageSize: 50,
      maxPages: 2,
    });
    expect(payload.includeOffline).toBe(false);
    expect(payload.pageSize).toBe(50);
    expect(payload.maxPages).toBe(2);
    expect(payload.totalFriends).toBe(1);
  });

  it('parses array variables for snapshot arguments', async () => {
    vi.mocked(fetchFriendsWithMeta).mockResolvedValue({
      friends: [],
      meta: { segments: [], truncated: false, total: 0, stale: false },
    });

    const resource = registeredResource(registerFriendsSnapshotResource);
    const uri = new URL('vrchat://friends/snapshot');
    await resource.read(uri, {
      includeOffline: ['false'],
      pageSize: ['25'],
      maxPages: ['3'],
    });

    expect(fetchFriendsWithMeta).toHaveBeenCalledWith({
      includeOffline: false,
      pageSize: 25,
      maxPages: 3,
    });
  });
});
