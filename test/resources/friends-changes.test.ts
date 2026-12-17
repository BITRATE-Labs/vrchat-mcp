import { describe, it, expect, vi } from 'vitest';
import { registeredResource } from '../helpers/fake-server.js';
import { registerFriendsChangesResource } from '../../src/resources/friendsChanges.js';
import { friendsChangeStore } from '../../src/services/friends/changes.js';

vi.mock('../../src/services/friends/changes.js', () => ({
  friendsChangeStore: {
    snapshot: vi.fn(),
  },
}));

const snapshotSpy = vi.spyOn(friendsChangeStore, 'snapshot');

function readChanges(uri: URL, variables: Record<string, unknown>) {
  const resource = registeredResource(registerFriendsChangesResource);
  const result = resource.read(uri, variables);
  if (result instanceof Promise) throw new Error('Expected a synchronous change feed.');
  return result;
}

describe('friends changes resource', () => {
  it('returns change snapshot with query parameters', () => {
    snapshotSpy.mockReturnValue({
      after: 10,
      nextAfter: 12,
      truncated: false,
      changedIds: ['usr_1'],
      events: [
        {
          sequence: 11,
          receivedAt: '2025-12-22T00:00:00Z',
          type: 'friend-online',
          userId: 'usr_1',
        },
      ],
    });

    const uri = new URL('vrchat://friends/changes?after=10&limit=2');
    const result = readChanges(uri, {});
    const payload = JSON.parse(result.contents[0]?.text ?? '{}') as {
      after: number;
      nextAfter: number;
      truncated: boolean;
      changedIds: string[];
    };

    expect(snapshotSpy).toHaveBeenCalledWith(10, 2);
    expect(payload.after).toBe(10);
    expect(payload.nextAfter).toBe(12);
    expect(payload.truncated).toBe(false);
    expect(payload.changedIds).toEqual(['usr_1']);
  });

  it('parses array variables for change feed', () => {
    snapshotSpy.mockReturnValue({
      after: 5,
      nextAfter: 6,
      truncated: false,
      changedIds: [],
      events: [],
    });

    const uri = new URL('vrchat://friends/changes');
    readChanges(uri, { after: ['5'], limit: ['1'] });

    expect(snapshotSpy).toHaveBeenCalledWith(5, 1);
  });
});
