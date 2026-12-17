import { z, type ZodType } from 'zod';
import { schemas } from '../../src/generated/vrchat-schemas.js';
import type * as MockTypes from './mock-types.js';

type ZodSchema<T> = ZodType<T>;

const ConfigSchema = schemas.APIConfig as ZodSchema<MockTypes.MockConfig>;
const SystemTimeSchema = z.string() as ZodSchema<MockTypes.MockSystemTime>;
const UserSchema = schemas.User as ZodSchema<MockTypes.MockUser>;
const CurrentUserSchema = schemas.CurrentUser as ZodSchema<MockTypes.MockCurrentUser>;
const FriendSchema = schemas.LimitedUserFriend as ZodSchema<MockTypes.MockFriend>;
const FriendStatusSchema = schemas.FriendStatus as ZodSchema<MockTypes.MockFriendStatus>;
const NotificationSchema = schemas.Notification as ZodSchema<MockTypes.MockNotification>;
const InviteMessageSchema = schemas.InviteMessage as ZodSchema<MockTypes.MockInviteMessage>;
const WorldSchema = schemas.World as ZodSchema<MockTypes.MockWorld>;
const FavoritedWorldSchema = schemas.FavoritedWorld as ZodSchema<MockTypes.MockFavoritedWorld>;
const InstanceSchema = schemas.Instance as ZodSchema<MockTypes.MockInstance>;
const AvatarSchema = schemas.Avatar as ZodSchema<MockTypes.MockAvatar>;
const FavoriteSchema = schemas.Favorite as ZodSchema<MockTypes.MockFavorite>;
const FavoriteGroupSchema = schemas.FavoriteGroup as ZodSchema<MockTypes.MockFavoriteGroup>;
const FavoriteLimitsSchema = schemas.FavoriteLimits as ZodSchema<MockTypes.MockFavoriteLimits>;
const GroupSchema = schemas.Group as ZodSchema<MockTypes.MockGroup>;
const GroupMemberSchema = schemas.GroupMember as ZodSchema<MockTypes.MockGroupMember>;
const GroupRoleSchema = schemas.GroupRole as ZodSchema<MockTypes.MockGroupRole>;
const GroupPermissionSchema = schemas.GroupPermission as ZodSchema<MockTypes.MockGroupPermission>;
const GroupAnnouncementSchema =
  schemas.GroupAnnouncement as ZodSchema<MockTypes.MockGroupAnnouncement>;
const GroupPostSchema = schemas.GroupPost as ZodSchema<MockTypes.MockGroupPost>;
const GroupInstanceSchema = schemas.GroupInstance as ZodSchema<MockTypes.MockGroupInstance>;
const CalendarEventSchema = schemas.CalendarEvent as ZodSchema<MockTypes.MockCalendarEvent>;

function parseArray<T>(schema: ZodSchema<T>, value: unknown, label: string): T[] {
  try {
    return schema.array().parse(value ?? []);
  } catch (err) {
    throw new Error(`Invalid ${label} data: ${(err as Error).message}`);
  }
}

function parseRecordArray<T>(
  schema: ZodSchema<T>,
  value: unknown,
  label: string
): Record<string, T[]> {
  if (!value || typeof value !== 'object') {
    throw new Error(`Invalid ${label} data: expected object.`);
  }
  const out: Record<string, T[]> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    out[key] = parseArray(schema, entry, `${label}.${key}`);
  }
  return out;
}

export function parseMockData(raw: unknown): MockTypes.MockData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Mock data is missing or invalid.');
  }
  const record = raw as Record<string, unknown>;

  const config = ConfigSchema.parse(record.config);
  const systemTime = SystemTimeSchema.parse(record.systemTime);
  const currentUser = CurrentUserSchema.parse(record.currentUser);
  const users = parseArray(UserSchema, record.users, 'users');
  const friends = parseArray(FriendSchema, record.friends, 'friends');
  const friendStatuses = (record.friendStatuses ?? {}) as Record<string, unknown>;
  const parsedFriendStatuses: Record<string, MockTypes.MockFriendStatus> = {};
  for (const [key, value] of Object.entries(friendStatuses)) {
    parsedFriendStatuses[key] = FriendStatusSchema.parse(value);
  }
  const notifications = parseArray(NotificationSchema, record.notifications, 'notifications');
  const inviteMessages = parseArray(InviteMessageSchema, record.inviteMessages, 'inviteMessages');
  const worlds = parseArray(WorldSchema, record.worlds, 'worlds');
  const favoritedWorlds = parseArray(
    FavoritedWorldSchema,
    record.favoritedWorlds,
    'favoritedWorlds'
  );
  const avatars = parseArray(AvatarSchema, record.avatars, 'avatars');
  const favorites = parseArray(FavoriteSchema, record.favorites, 'favorites');
  const favoriteGroups = parseArray(FavoriteGroupSchema, record.favoriteGroups, 'favoriteGroups');
  const favoriteLimits = FavoriteLimitsSchema.parse(record.favoriteLimits);

  const instancesRaw = record.instances;
  if (!instancesRaw || typeof instancesRaw !== 'object') {
    throw new Error('Mock instances are missing or invalid.');
  }
  const instances: Record<string, MockTypes.MockInstance> = {};
  for (const [key, value] of Object.entries(instancesRaw as Record<string, unknown>)) {
    instances[key] = InstanceSchema.parse(value);
  }

  const instancesByShortName = (record.instancesByShortName ?? {}) as Record<string, string>;
  const recentLocations = (record.recentLocations ?? []) as string[];

  const groups = parseArray(GroupSchema, record.groups, 'groups');
  const groupMembers = parseRecordArray(GroupMemberSchema, record.groupMembers, 'groupMembers');
  const groupRoles = parseRecordArray(GroupRoleSchema, record.groupRoles, 'groupRoles');
  const groupPermissions = parseRecordArray(
    GroupPermissionSchema,
    record.groupPermissions,
    'groupPermissions'
  );
  const groupAnnouncements = parseRecordArray(
    GroupAnnouncementSchema,
    record.groupAnnouncements,
    'groupAnnouncements'
  );
  const groupPosts = parseRecordArray(GroupPostSchema, record.groupPosts, 'groupPosts');
  const groupInstances = parseRecordArray(
    GroupInstanceSchema,
    record.groupInstances,
    'groupInstances'
  );

  const calendarEvents = parseArray(CalendarEventSchema, record.calendarEvents, 'calendarEvents');
  const calendarFeatured = parseArray(
    CalendarEventSchema,
    record.calendarFeatured,
    'calendarFeatured'
  );
  const calendarFollowed = parseArray(
    CalendarEventSchema,
    record.calendarFollowed,
    'calendarFollowed'
  );
  const calendarGroupEvents = parseRecordArray(
    CalendarEventSchema,
    record.calendarGroupEvents,
    'calendarGroupEvents'
  );

  return {
    config,
    systemTime,
    currentUser,
    users,
    friends,
    friendStatuses: parsedFriendStatuses,
    notifications,
    inviteMessages,
    worlds,
    favoritedWorlds,
    avatars,
    favorites,
    favoriteGroups,
    favoriteLimits,
    instances,
    instancesByShortName,
    recentLocations,
    groups,
    groupMembers,
    groupRoles,
    groupPermissions,
    groupAnnouncements,
    groupPosts,
    groupInstances,
    calendarEvents,
    calendarFeatured,
    calendarFollowed,
    calendarGroupEvents,
  };
}
