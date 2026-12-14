import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../../src/core/readTools.js', () => ({
  callReadOperation: vi.fn(),
}));

import { callReadOperation } from '../../../src/core/readTools.js';
import { cacheManager } from '../../../src/services/cache.js';
import {
  listRecentNotifications,
  listNotificationsV2,
} from '../../../src/services/notifications/curated.js';

describe('notifications curated service', () => {
  beforeEach(() => {
    cacheManager.invalidateAll();
    vi.mocked(callReadOperation).mockReset();
  });

  it('filters unread notifications and maps summary fields', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data: [
        {
          id: 'ntf_1',
          type: 'invite',
          message: 'Hello',
          created_at: '2025-12-22T00:00:00Z',
          senderUserId: 'usr_1',
          seen: false,
        },
        {
          id: 'ntf_2',
          type: 'invite',
          message: 'Seen',
          created_at: '2025-12-22T00:05:00Z',
          senderUserId: 'usr_2',
          seen: true,
        },
      ],
      page: { pages: 1, items: 2, pageSize: 50, offsetStart: 0, truncated: false },
    });

    const result = await listRecentNotifications({ unreadOnly: true });

    expect(result.notifications).toHaveLength(1);
    expect(result.notifications[0]).toMatchObject({
      id: 'ntf_1',
      type: 'invite',
      message: 'Hello',
      createdAt: '2025-12-22T00:00:00Z',
      senderUserId: 'usr_1',
      seen: false,
    });
    expect(result.pageSize).toBe(50);
    expect(result.maxPages).toBe(5);
    expect(result.truncated).toBe(false);
  });

  it('omits empty optional filters', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data: [],
      page: { pages: 1, items: 0, pageSize: 10, offsetStart: 0, truncated: false },
    });

    await listRecentNotifications({ type: '', after: ' ', pageSize: 10, maxPages: 1 });

    expect(callReadOperation).toHaveBeenCalledWith(
      'getNotifications',
      { after: undefined },
      expect.any(Object)
    );
  });

  it('filters legacy types locally when VRChat returns a mixed page', async () => {
    const data = [
      { id: 'frq_1', type: 'friendRequest', seen: false },
      { id: 'not_2', type: 'invite', details: '{"worldId":"wrld_1:123"}', seen: false },
      { id: 'not_3', type: 'invite', seen: true },
    ];
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data,
      page: { pages: 1, items: 3, pageSize: 3, offsetStart: 0, truncated: true },
    });

    const result = await listRecentNotifications({ type: 'invite', unreadOnly: true });
    expect(result).toMatchObject({
      notifications: [{ id: 'not_2', details: { worldId: 'wrld_1:123' } }],
      page: { items: 3 },
      truncated: true,
    });
    expect((await listRecentNotifications({ type: 'all' })).notifications).toHaveLength(3);
    expect(callReadOperation).toHaveBeenCalledExactlyOnceWith(
      'getNotifications',
      { after: undefined },
      expect.any(Object)
    );
  });

  it('returns compact V2 group and event references and preserves unfamiliar notices', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data: [
        {
          id: 'notice_1',
          type: 'group.announcement',
          title: 'Group announcement',
          message: 'Schedule changed',
          createdAt: '2026-12-01T12:00:00Z',
          senderUserId: null,
          senderUsername: null,
          data: { groupId: 'grp_1', groupName: 'Group', announcementTitle: 'Schedule' },
          receiverUserId: 'usr_private',
          responses: [{ label: 'Ignore' }],
        },
        {
          id: 'notice_2',
          type: 'event.announcement',
          data: { ownerId: 'grp_2', ownerName: 'Host', title: 'Opening' },
          relatedNotificationsId: 'cal_2',
        },
        {
          id: 'notice_3',
          type: 'group.event.starting',
          link: 'event:grp_3,cal_3',
          data: {},
        },
        {
          id: 'notice_4',
          type: 'future.type',
          senderUserId: 'usr_4',
          senderUsername: 'Sender',
          data: { title: 'unrelated', ownerId: 'usr_other', nested: ['private'] },
          relatedNotificationsId: 'not_4',
          details: { raw: 'private' },
        },
      ],
    });

    const result = await listNotificationsV2({});
    expect(callReadOperation).toHaveBeenCalledExactlyOnceWith(
      'getNotificationV2s',
      { limit: 50 },
      undefined
    );
    expect(result).toEqual({
      scanned: 4,
      totalNotifications: 4,
      limit: 50,
      limitReached: false,
      stale: false,
      notifications: [
        {
          id: 'notice_1',
          type: 'group.announcement',
          title: 'Group announcement',
          message: 'Schedule changed',
          createdAt: '2026-12-01T12:00:00Z',
          groupId: 'grp_1',
          groupName: 'Group',
          announcementTitle: 'Schedule',
        },
        {
          id: 'notice_2',
          type: 'event.announcement',
          groupId: 'grp_2',
          groupName: 'Host',
          eventTitle: 'Opening',
          calendarId: 'cal_2',
        },
        {
          id: 'notice_3',
          type: 'group.event.starting',
          groupId: 'grp_3',
          calendarId: 'cal_3',
        },
        { id: 'notice_4', type: 'future.type', senderUserId: 'usr_4', senderUsername: 'Sender' },
      ],
    });
  });

  it('filters one bounded V2 window without hiding that the limit was reached', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data: [
        { id: 'n1', type: 'group.invite', seen: true },
        { id: 'n2', type: 'group.invite', seen: false, data: { groupName: 'Group' } },
        { id: 'n3', type: 'group.invite' },
        { id: 'n4', type: 'new.type', seen: false, data: ['unfamiliar'] },
        { id: 'n5', type: 'group.invite', seen: false },
      ],
    });
    const result = await listNotificationsV2({ type: 'group.invite', unreadOnly: true, limit: 4 });
    expect(result).toMatchObject({
      scanned: 4,
      totalNotifications: 1,
      limitReached: true,
      notifications: [{ id: 'n2', groupName: 'Group', seen: false }],
    });
    const other = await listNotificationsV2({ limit: 4, type: 'new.type' });
    expect(other.notifications).toEqual([{ id: 'n4', type: 'new.type', seen: false }]);
    expect(callReadOperation).toHaveBeenCalledExactlyOnceWith(
      'getNotificationV2s',
      { limit: 4 },
      undefined
    );
  });
});
