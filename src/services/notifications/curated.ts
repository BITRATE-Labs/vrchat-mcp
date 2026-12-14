import { callReadOperationParsed } from '../api/client.js';
import { buildCacheKey, cacheConfig, cacheManager } from '../cache.js';
import {
  mapNotification,
  mapNotificationV2,
  type NotificationSummary,
  type NotificationsV2Input,
  type NotificationsV2Output,
} from '../../models/notifications.js';
import { nonEmptyString } from '../../utils/strings.js';

const DEFAULT_PAGE_SIZE = 50;
const DEFAULT_MAX_PAGES = 5;

function filterNotifications<T extends { type?: string; seen?: boolean }>(
  notifications: T[],
  filters: { type?: string; unreadOnly?: boolean }
): T[] {
  const type = nonEmptyString(filters.type);
  return notifications.filter(
    (notice) =>
      (!type || type === 'all' || notice.type === type) &&
      (!filters.unreadOnly || notice.seen === false)
  );
}

export async function listRecentNotifications(input: {
  type?: string;
  unreadOnly?: boolean;
  pageSize?: number;
  maxPages?: number;
  maxItems?: number;
  after?: string;
}): Promise<{
  notifications: NotificationSummary[];
  page?: {
    pages: number;
    items: number;
    pageSize: number;
    offsetStart: number;
    truncated: boolean;
  };
  truncated: boolean;
  stale: boolean;
  pageSize: number;
  maxPages: number;
}> {
  const pageSize =
    typeof input.pageSize === 'number' ? Math.floor(input.pageSize) : DEFAULT_PAGE_SIZE;
  const maxPages =
    typeof input.maxPages === 'number' ? Math.floor(input.maxPages) : DEFAULT_MAX_PAGES;
  const maxItems =
    typeof input.maxItems === 'number' ? Math.floor(input.maxItems) : pageSize * maxPages;
  const after = nonEmptyString(input.after);

  const cacheKey = buildCacheKey('notifications:recent', {
    pageSize,
    maxPages,
    maxItems,
    after,
  });
  const tags = ['notifications'];
  const { value, stale } = await cacheManager.getOrSetStale(
    cacheKey,
    cacheConfig.notificationsTtlMs,
    cacheConfig.notificationsStaleTtlMs,
    tags,
    async () => {
      const result = await callReadOperationParsed(
        'getNotifications',
        { after },
        {
          page: {
            enabled: true,
            size: pageSize,
            maxPages,
            maxItems,
          },
        }
      );
      const notifications = result.data
        .map(mapNotification)
        .filter((notification): notification is NotificationSummary => Boolean(notification));
      return {
        notifications,
        page: result.page,
        truncated: result.page?.truncated ?? false,
      };
    }
  );

  return {
    // The API no longer honors the legacy type parameter.
    notifications: filterNotifications(value.notifications, input),
    page: value.page,
    truncated: value.truncated,
    stale,
    pageSize,
    maxPages,
  };
}

export async function listNotificationsV2(
  input: NotificationsV2Input
): Promise<NotificationsV2Output> {
  const limit = input.limit ?? DEFAULT_PAGE_SIZE;
  const { value, stale } = await cacheManager.getOrSetStale(
    buildCacheKey('notifications:v2', { limit }),
    cacheConfig.notificationsTtlMs,
    cacheConfig.notificationsStaleTtlMs,
    ['notifications'],
    async () => {
      const { data } = await callReadOperationParsed('getNotificationV2s', { limit });
      return data.slice(0, limit).map(mapNotificationV2);
    }
  );
  const notifications = filterNotifications(value, input);
  return {
    limit,
    scanned: value.length,
    limitReached: value.length === limit,
    totalNotifications: notifications.length,
    stale,
    notifications,
  };
}
