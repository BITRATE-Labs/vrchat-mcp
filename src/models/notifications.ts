import { z } from 'zod';
import { schemas } from '../generated/vrchat-schemas.js';
import { ApiObjectSchema } from './common.js';
import { nonEmptyString } from '../utils/strings.js';
import { JsonValueSchema, isJsonValue, parseJsonText, type JsonValue } from '../utils/json.js';

export const NotificationSummarySchema = z.object({
  id: schemas.NotificationID,
  type: z.string().optional(),
  message: z.string().optional(),
  createdAt: z.string().optional(),
  senderUserId: schemas.UserID.optional(),
  seen: z.boolean().optional(),
  details: JsonValueSchema.optional(),
});

export const NotificationPageSchema = z.object({
  pages: z.number().int().min(0),
  items: z.number().int().min(0),
  pageSize: z.number().int().min(1),
  offsetStart: z.number().int().min(0),
  truncated: z.boolean(),
});

const notificationFilters = {
  type: z
    .string()
    .optional()
    .describe('Filter the result by exact type.'),
  unreadOnly: z.boolean().optional().describe('Keep only unseen notices.'),
};

export const NotificationsRecentInputSchema = z.strictObject({
  ...notificationFilters,
  pageSize: z.number().int().min(1).max(100).optional().describe('Notices per page, default 50.'),
  maxPages: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe('Page cap (default 5).'),
  maxItems: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe('Cap before filtering.'),
  after: z.string().optional().describe('VRChat time filter. Friend requests may ignore it.'),
});

export const NotificationsRecentOutputSchema = z.object({
  pageSize: z.number().int().min(1),
  maxPages: z.number().int().min(1),
  totalNotifications: z.number().int().min(0),
  truncated: z.boolean(),
  stale: z.boolean(),
  page: NotificationPageSchema.optional(),
  notifications: z.array(NotificationSummarySchema),
});

export type NotificationSummary = z.infer<typeof NotificationSummarySchema>;

const NotificationV2BaseSchema = z.object({
  id: z.string().min(1).describe('V2 notice ID.'),
  type: z.string().min(1),
  title: z.string().optional(),
  message: z.string().optional(),
  createdAt: z.string().optional(),
  seen: z.boolean().optional(),
});

// V2 types and payloads are open-ended. Read only the fields used by the summary.
export const NotificationV2RecordSchema = NotificationV2BaseSchema.extend({
  senderUserId: schemas.UserID.nullish(),
  senderUsername: z.string().nullish(),
  link: z.string().nullish(),
  relatedNotificationsId: z.string().nullish(),
  data: ApiObjectSchema.catch({}),
});

const NotificationV2SummarySchema = NotificationV2BaseSchema.extend({
  senderUserId: schemas.UserID.optional(),
  senderUsername: z.string().optional(),
  groupId: schemas.GroupID.optional(),
  groupName: z.string().optional(),
  calendarId: schemas.CalendarID.optional(),
  eventTitle: z.string().optional(),
  announcementTitle: z.string().optional(),
});

const notificationLimit = z.number().int().min(1).max(100);

export const NotificationsV2InputSchema = z.strictObject({
  ...notificationFilters,
  limit: notificationLimit
    .optional()
    .describe('Page size before filtering (default 50).'),
});

export const NotificationsV2OutputSchema = z.object({
  limit: notificationLimit,
  scanned: z.number().int().min(0).describe('Count before filtering.'),
  limitReached: z.boolean().describe('Older notices may exist.'),
  totalNotifications: z.number().int().min(0).describe('Matches on this page.'),
  stale: z.boolean(),
  notifications: z.array(NotificationV2SummarySchema),
});

export type NotificationsV2Input = z.infer<typeof NotificationsV2InputSchema>;
export type NotificationsV2Output = z.infer<typeof NotificationsV2OutputSchema>;

type NotificationV2Record = z.infer<typeof NotificationV2RecordSchema>;

function notificationReferences({ data, link, relatedNotificationsId, type }: NotificationV2Record) {
  const eventLink = /^event:(grp_[\w-]+),(cal_[\w-]+)$/.exec(link ?? '');
  const isEvent = eventLink !== null || /^(?:group\.)?event\./.test(type);
  const eventId =
    isEvent && relatedNotificationsId?.startsWith('cal_') ? relatedNotificationsId : undefined;
  return {
    groupId:
      eventLink?.[1] ??
      nonEmptyString(data.groupId) ??
      (isEvent ? nonEmptyString(data.ownerId) : undefined),
    groupName:
      nonEmptyString(data.groupName) ?? (isEvent ? nonEmptyString(data.ownerName) : undefined),
    calendarId: eventLink?.[2] ?? eventId,
    eventTitle: isEvent ? nonEmptyString(data.title) : undefined,
    announcementTitle: nonEmptyString(data.announcementTitle),
  };
}

export function mapNotificationV2(
  record: NotificationV2Record
): z.infer<typeof NotificationV2SummarySchema> {
  return {
    id: record.id,
    type: record.type,
    title: record.title,
    message: record.message,
    createdAt: record.createdAt,
    seen: record.seen,
    senderUserId: record.senderUserId ?? undefined,
    senderUsername: record.senderUsername ?? undefined,
    ...notificationReferences(record),
  };
}

export function parseNotificationDetails(raw: JsonValue): JsonValue {
  if (typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return raw;
  const parsed = parseJsonText(trimmed);
  return parsed ?? raw;
}

export function mapNotification(
  notification: Partial<z.infer<typeof schemas.Notification>>
): NotificationSummary | null {
  const id = notification.id ?? '';
  if (!id) return null;
  return {
    id,
    type: notification.type ?? undefined,
    message: notification.message ?? undefined,
    createdAt: notification.created_at ?? undefined,
    senderUserId: notification.senderUserId ?? undefined,
    seen: notification.seen ?? undefined,
    details: isJsonValue(notification.details)
      ? parseNotificationDetails(notification.details)
      : undefined,
  };
}
