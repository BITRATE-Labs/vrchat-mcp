import OpenAPIBackend, {
  type Context,
  type HandlerMap,
  type OpenAPIBackend as OpenAPIBackendType,
  type Request as OpenApiRequest,
} from 'openapi-backend';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  loadSpec,
  collectOperationIds,
  collectSecuritySchemes,
  filterHandlers,
} from './mock-spec.js';
import addFormats from 'ajv-formats';
import type Ajv from 'ajv';
import { mockData } from '../fixtures/mock-data/index.js';
import { mockSchema } from '../fixtures/mock-data/builders.js';
import type * as MockTypes from './mock-types.js';
import { parseMockData } from './mock-data.js';
import {
  normalizeHeaders,
  readBody,
  sendError,
  sendJson,
  type ResponseCarrier,
} from './mock-http.js';
import {
  firstValue,
  parseBoolean,
  getQueryValue,
  getParamValue,
  applyPagination,
  applyPaginatedList,
  applyCursorPage,
  applySearch,
  parseQuery,
} from './mock-queries.js';
export { parseQuery } from './mock-queries.js';

export type { MockServer } from './mock-types.js';

type MockContext = Context<
  unknown,
  Record<string, string>,
  Record<string, string | string[]>,
  Record<string, string | string[]>,
  Record<string, string>
>;

function toContext(value: unknown): MockContext {
  return value as MockContext;
}

function toResponse(value: unknown): ServerResponse {
  return value as ServerResponse;
}

function isIgnoredValidationNoise(operationId: string | undefined, error: unknown): boolean {
  if (operationId !== 'inviteMyselfTo' && operationId !== 'inviteUser') return false;
  const record = error as { instancePath?: unknown; keyword?: unknown; schemaPath?: unknown };
  return (
    record.instancePath === '/details' &&
    record.keyword === 'oneOf' &&
    typeof record.schemaPath === 'string' &&
    record.schemaPath.endsWith('/properties/details/oneOf')
  );
}

function groupCalendarEvent(id: string, groupId: string, body?: Record<string, unknown>) {
  const startsAt = typeof body?.startsAt === 'string' ? body.startsAt : '2025-12-22T20:00:00Z';
  const endsAt = typeof body?.endsAt === 'string' ? body.endsAt : '2025-12-22T21:00:00Z';
  return mockSchema<MockTypes.MockCalendarEvent>('CalendarEvent', {
    id,
    groupId,
    title: typeof body?.title === 'string' ? body.title : 'Mock Group Event',
    description: typeof body?.description === 'string' ? body.description : 'Mock event',
    category: typeof body?.category === 'string' ? body.category : 'hangout',
    startsAt,
    endsAt,
    accessType: typeof body?.accessType === 'string' ? body.accessType : 'group',
  });
}

export interface MockServerOptions {
  specPath?: string | URL;
}

export async function createMockServer(
  options: MockServerOptions = {}
): Promise<MockTypes.MockServer> {
  const spec = await loadSpec(options.specPath);
  const operationIds = collectOperationIds(spec);
  const securitySchemes = collectSecuritySchemes(spec);
  const data = parseMockData(mockData);
  let instanceCounter = Object.keys(data.instances).length;
  let notificationCounter = data.notifications.length;
  let groupPostCounter = Object.values(data.groupPosts).reduce((sum, list) => sum + list.length, 0);
  let calendarCounter =
    data.calendarEvents.length +
    data.calendarFeatured.length +
    data.calendarFollowed.length +
    Object.values(data.calendarGroupEvents).reduce((sum, list) => sum + list.length, 0);

  function recordInvite(message: string, worldId: string) {
    notificationCounter += 1;
    const id = `not_${notificationCounter.toString().padStart(4, '0')}`;

    const storedNotification = mockSchema<MockTypes.MockNotification>('Notification', {
      id,
      type: 'invite',
      message,
    });
    const sentNotification = mockSchema<MockTypes.MockSentNotification>('SentNotification', {
      id,
      type: 'invite',
      message,
      details: { worldId, worldName: worldId },
    });
    data.notifications.push(storedNotification);
    return sentNotification;
  }

  const api = new OpenAPIBackend({
    definition: spec,
    strict: false,
    validate: true,
    // Skip OpenAPI definition validation; VRChat spec fails schema validation.
    quick: true,
    coerceTypes: true,
    customizeAjv: (ajv: Ajv): Ajv => {
      addFormats(ajv);
      return ajv;
    },
  }) as OpenAPIBackendType;

  if (securitySchemes.has('authCookie')) api.registerSecurityHandler('authCookie', () => true);
  if (securitySchemes.has('authHeader')) api.registerSecurityHandler('authHeader', () => true);
  if (securitySchemes.has('twoFactorAuthCookie')) {
    api.registerSecurityHandler('twoFactorAuthCookie', () => true);
  }

  const updateSelf = (c: unknown, _req: unknown, res: unknown) => {
    const context = toContext(c);
    const userId = getParamValue(context.request.params, 'userId');
    const body = context.request.body as Record<string, unknown> | undefined;
    if (!userId) {
      sendError(toResponse(res), 400, 'Missing userId');
      return;
    }
    if (!body || typeof body !== 'object') {
      sendError(toResponse(res), 400, 'Missing body');
      return;
    }
    if (data.currentUser.id !== userId) {
      sendError(toResponse(res), 403, 'Forbidden');
      return;
    }
    Object.assign(data.currentUser, body);
    const userIndex = data.users.findIndex((entry) => entry.id === userId);
    if (userIndex >= 0) {
      Object.assign(data.users[userIndex], body);
    }
    sendJson(toResponse(res), 200, data.currentUser);
  };

  const handlers: HandlerMap = {
    getConfig: (_c, _req, res) => {
      sendJson(toResponse(res), 200, data.config);
    },
    getSystemTime: (_c, _req, res) => {
      sendJson(toResponse(res), 200, data.systemTime);
    },
    getCurrentUser: (_c, _req, res) => {
      sendJson(toResponse(res), 200, data.currentUser);
    },
    getUser: (c, _req, res) => {
      const context = toContext(c);
      const userId = getParamValue(context.request.params, 'userId');
      const user = data.users.find((entry) => entry.id === userId);
      if (!user) {
        sendError(toResponse(res), 404, 'User not found');
        return;
      }
      sendJson(toResponse(res), 200, user);
    },
    getUserByName: (c, _req, res) => {
      const context = toContext(c);
      const username = getParamValue(context.request.params, 'username');
      const user = data.users.find((entry) => entry.username === username);
      if (!user) {
        sendError(toResponse(res), 404, 'User not found');
        return;
      }
      sendJson(toResponse(res), 200, user);
    },
    updateProfile: updateSelf,
    updateUser: updateSelf,
    searchUsers: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const matches = applySearch(data.users, query, ['displayName', 'username']);
      sendJson(toResponse(res), 200, applyPagination(matches, query));
    },
    searchGroups: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const matches = applySearch(data.groups, query, ['name'], 'query');
      sendJson(toResponse(res), 200, applyPagination(matches, query));
    },
    getUserGroups: (_c, _req, res) => {
      const groups = data.groups.map((group) => ({
        id: group.id,
        groupId: group.id,
        name: group.name,
        shortCode: group.shortCode,
      }));
      sendJson(toResponse(res), 200, groups);
    },
    getUserGroupRequests: (_c, _req, res) => {
      sendJson(toResponse(res), 200, data.groups.slice(0, 1));
    },
    getUserRepresentedGroup: (_c, _req, res) => {
      const group = data.groups[0];
      if (!group) {
        sendError(toResponse(res), 404, 'Group not found');
        return;
      }
      sendJson(toResponse(res), 200, group);
    },
    getFriends: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const offlineOnly = parseBoolean(getQueryValue(query, 'offline')) ?? false;
      const filtered = offlineOnly
        ? data.friends.filter((friend) => {
            const location = typeof friend.location === 'string' ? friend.location : '';
            const status = typeof friend.status === 'string' ? friend.status : '';
            return location === 'offline' || status === 'offline';
          })
        : data.friends.filter((friend) => {
            const location = typeof friend.location === 'string' ? friend.location : '';
            const status = typeof friend.status === 'string' ? friend.status : '';
            return location !== 'offline' && status !== 'offline';
          });
      sendJson(toResponse(res), 200, applyPagination(filtered, query));
    },
    getFriendStatus: (c, _req, res) => {
      const context = toContext(c);
      const userId = getParamValue(context.request.params, 'userId');
      if (!userId) {
        sendError(toResponse(res), 400, 'Missing userId');
        return;
      }
      const status = data.friendStatuses[userId] ?? { status: 'unknown' };
      sendJson(toResponse(res), 200, status);
    },
    getUserFriends: (_c, _req, res) => {
      sendJson(toResponse(res), 200, data.friends);
    },
    getNotifications: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      sendJson(toResponse(res), 200, applyPagination(data.notifications, query));
    },
    getNotification: (c, _req, res) => {
      const context = toContext(c);
      const notificationId = getParamValue(context.request.params, 'notificationId');
      const notification = data.notifications.find((entry) => entry.id === notificationId);
      if (!notification) {
        sendError(toResponse(res), 404, 'Notification not found');
        return;
      }
      sendJson(toResponse(res), 200, notification);
    },
    getWorld: (c, _req, res) => {
      const context = toContext(c);
      const worldId = getParamValue(context.request.params, 'worldId');
      const world = data.worlds.find((entry) => entry.id === worldId);
      if (!world) {
        sendError(toResponse(res), 404, 'World not found');
        return;
      }
      sendJson(toResponse(res), 200, world);
    },
    searchWorlds: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const matches = applySearch(data.worlds, query, ['name']);
      sendJson(toResponse(res), 200, applyPagination(matches, query));
    },
    getActiveWorlds: (c, _req, res) => {
      const context = toContext(c);
      sendJson(toResponse(res), 200, applyPagination(data.worlds, context.request.query));
    },
    getRecentWorlds: (c, _req, res) => {
      const context = toContext(c);
      sendJson(toResponse(res), 200, applyPagination(data.worlds, context.request.query));
    },
    getFavoritedWorlds: (c, _req, res) => {
      const context = toContext(c);
      sendJson(toResponse(res), 200, applyPagination(data.favoritedWorlds, context.request.query));
    },
    getInstance: (c, _req, res) => {
      const context = toContext(c);
      const worldId = getParamValue(context.request.params, 'worldId');
      const instanceId = getParamValue(context.request.params, 'instanceId');
      const key = worldId && instanceId ? `${worldId}:${instanceId}` : '';
      const instance = key ? data.instances[key] : undefined;
      if (!instance) {
        sendError(toResponse(res), 404, 'Instance not found');
        return;
      }
      sendJson(toResponse(res), 200, instance);
    },
    getInstanceByShortName: (c, _req, res) => {
      const context = toContext(c);
      const shortName = getParamValue(context.request.params, 'shortName');
      const key = shortName ? data.instancesByShortName[shortName] : undefined;
      const instance = key ? data.instances[key] : undefined;
      if (!instance) {
        sendError(toResponse(res), 404, 'Instance not found');
        return;
      }
      sendJson(toResponse(res), 200, instance);
    },
    getRecentLocations: (c, _req, res) => {
      const context = toContext(c);
      sendJson(toResponse(res), 200, applyPagination(data.recentLocations, context.request.query));
    },
    createInstance: (c, _req, res) => {
      const context = toContext(c);
      const body = context.request.body as Record<string, unknown> | undefined;
      const worldId = typeof body?.worldId === 'string' ? body.worldId : undefined;
      if (!worldId) {
        sendError(toResponse(res), 400, 'Missing worldId');
        return;
      }
      instanceCounter += 1;
      const instanceId = `inst_mock_${instanceCounter}`;
      const location = `${worldId}:${instanceId}`;
      const world = data.worlds.find((entry) => entry.id === worldId);
      const instance = mockSchema<MockTypes.MockInstance>('Instance', {
        id: location,
        instanceId,
        location,
        worldId,
        world: world ? { id: world.id, name: world.name } : undefined,
        ownerId: typeof body?.ownerId === 'string' ? body.ownerId : undefined,
        type: typeof body?.type === 'string' ? body.type : undefined,
        region: typeof body?.region === 'string' ? body.region : undefined,
        displayName: typeof body?.displayName === 'string' ? body.displayName : undefined,
        calendarEntryId:
          typeof body?.calendarEntryId === 'string' ? body.calendarEntryId : undefined,
      });
      data.instances[location] = instance;
      sendJson(toResponse(res), 200, instance);
    },
    inviteMyselfTo: (c, _req, res) => {
      const context = toContext(c);
      const worldId = getParamValue(context.request.params, 'worldId');
      const instanceId = getParamValue(context.request.params, 'instanceId');
      if (!worldId || !instanceId) {
        sendError(toResponse(res), 400, 'Missing worldId or instanceId');
        return;
      }
      const message = `Invite myself to ${worldId}:${instanceId}`;
      sendJson(toResponse(res), 200, recordInvite(message, worldId));
    },
    inviteUser: (c, _req, res) => {
      const context = toContext(c);
      const userId = getParamValue(context.request.params, 'userId');
      const body = context.request.body as Record<string, unknown> | undefined;
      const instanceId = typeof body?.instanceId === 'string' ? body.instanceId : undefined;
      if (!userId || !instanceId) {
        sendError(toResponse(res), 400, 'Missing userId or instanceId');
        return;
      }
      const message = `Invite ${userId} to ${instanceId}`;
      sendJson(toResponse(res), 200, recordInvite(message, instanceId));
    },
    getAvatar: (c, _req, res) => {
      const context = toContext(c);
      const avatarId = getParamValue(context.request.params, 'avatarId');
      const avatar = data.avatars.find((entry) => entry.id === avatarId);
      if (!avatar) {
        sendError(toResponse(res), 404, 'Avatar not found');
        return;
      }
      sendJson(toResponse(res), 200, avatar);
    },
    searchAvatars: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const matches = applySearch(data.avatars, query, ['name']);
      sendJson(toResponse(res), 200, applyPagination(matches, query));
    },
    getFavoritedAvatars: (c, _req, res) => {
      const context = toContext(c);
      sendJson(toResponse(res), 200, applyPagination(data.avatars, context.request.query));
    },
    getFavorites: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const typeValue = firstValue(getQueryValue(query, 'type'));
      const filtered = typeValue
        ? data.favorites.filter((entry) => entry.type === typeValue)
        : data.favorites;
      sendJson(toResponse(res), 200, applyPagination(filtered, query));
    },
    getFavoriteGroups: (c, _req, res) => {
      const context = toContext(c);
      sendJson(toResponse(res), 200, applyPagination(data.favoriteGroups, context.request.query));
    },
    getFavoriteLimits: (_c, _req, res) => {
      sendJson(toResponse(res), 200, data.favoriteLimits);
    },
    getGroup: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId');
      const group = data.groups.find((entry) => entry.id === groupId);
      if (!group) {
        sendError(toResponse(res), 404, 'Group not found');
        return;
      }
      sendJson(toResponse(res), 200, group);
    },
    getGroupMembers: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const members = data.groupMembers[groupId] ?? [];
      sendJson(toResponse(res), 200, applyPagination(members, context.request.query));
    },
    getGroupMember: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const userId = getParamValue(context.request.params, 'userId');
      const members = data.groupMembers[groupId] ?? [];
      const member = members.find((entry) => entry.userId === userId);
      if (!member) {
        sendError(toResponse(res), 404, 'Group member not found');
        return;
      }
      sendJson(toResponse(res), 200, member);
    },
    getGroupRoles: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      sendJson(toResponse(res), 200, data.groupRoles[groupId] ?? []);
    },
    getGroupPermissions: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      sendJson(toResponse(res), 200, data.groupPermissions[groupId] ?? []);
    },
    getGroupAnnouncements: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const announcements = data.groupAnnouncements[groupId] ?? [];
      sendJson(toResponse(res), 200, applyPagination(announcements, context.request.query));
    },
    getGroupPosts: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const posts = data.groupPosts[groupId] ?? [];
      sendJson(toResponse(res), 200, { posts: applyPagination(posts, context.request.query) });
    },
    addGroupPost: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const body = context.request.body as Record<string, unknown> | undefined;
      if (!groupId) {
        sendError(toResponse(res), 400, 'Missing groupId');
        return;
      }
      groupPostCounter += 1;
      const post = {
        id: `not_mock_post_${groupPostCounter}`,
        groupId,
        title: typeof body?.title === 'string' ? body.title : 'Mock Post',
        text: typeof body?.text === 'string' ? body.text : 'Mock post body',
        visibility: typeof body?.visibility === 'string' ? body.visibility : 'group',
        roleId: Array.isArray(body?.roleIds) ? (body?.roleIds as string[]) : undefined,
        imageId: typeof body?.imageId === 'string' ? body.imageId : undefined,
      };
      if (!data.groupPosts[groupId]) {
        data.groupPosts[groupId] = [];
      }
      data.groupPosts[groupId].unshift(post as (typeof data.groupPosts)[string][number]);
      sendJson(toResponse(res), 200, post);
    },
    updateGroupPost: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const notificationId = getParamValue(context.request.params, 'notificationId') ?? '';
      const body = context.request.body as Record<string, unknown> | undefined;
      const posts = data.groupPosts[groupId] ?? [];
      const post = posts.find((entry) => entry.id === notificationId) as
        Record<string, unknown> | undefined;
      if (!post) {
        sendError(toResponse(res), 404, 'Group post not found');
        return;
      }
      // The real endpoint replaces the whole post, so mirror that rather than merging:
      // a handler that merged would hide exactly the field-loss bug this tool guards against.
      post.title = body?.title;
      post.text = body?.text;
      post.visibility = body?.visibility;
      post.roleId = Array.isArray(body?.roleIds) ? body?.roleIds : undefined;
      post.imageId = typeof body?.imageId === 'string' ? body.imageId : undefined;
      sendJson(toResponse(res), 200, post);
    },
    deleteGroupPost: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const notificationId = getParamValue(context.request.params, 'notificationId') ?? '';
      const posts = data.groupPosts[groupId] ?? [];
      const index = posts.findIndex((entry) => entry.id === notificationId);
      if (index === -1) {
        sendError(toResponse(res), 404, 'Group post not found');
        return;
      }
      posts.splice(index, 1);
      sendJson(toResponse(res), 200, { status: 'success' });
    },
    getGroupInstances: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      sendJson(toResponse(res), 200, data.groupInstances[groupId] ?? []);
    },
    getCalendarEvents: (c, _req, res) => {
      const context = toContext(c);
      sendJson(
        toResponse(res),
        200,
        applyPaginatedList(data.calendarEvents, context.request.query)
      );
    },
    getFeaturedCalendarEvents: (c, _req, res) => {
      const context = toContext(c);
      sendJson(
        toResponse(res),
        200,
        applyPaginatedList(data.calendarFeatured, context.request.query)
      );
    },
    getFollowedCalendarEvents: (c, _req, res) => {
      const context = toContext(c);
      sendJson(
        toResponse(res),
        200,
        applyPaginatedList(data.calendarFollowed, context.request.query)
      );
    },
    discoverCalendarEvents: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const matches = applySearch(data.calendarEvents, query, ['title'], 'search');
      sendJson(toResponse(res), 200, applyCursorPage(matches, query));
    },
    searchCalendarEvents: (c, _req, res) => {
      const context = toContext(c);
      const query = context.request.query;
      const matches = applySearch(data.calendarEvents, query, ['title'], 'searchTerm');
      sendJson(toResponse(res), 200, applyPaginatedList(matches, query));
    },
    getGroupCalendarEvents: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const events = data.calendarGroupEvents[groupId] ?? [];
      sendJson(toResponse(res), 200, applyPaginatedList(events, context.request.query));
    },
    getGroupNextCalendarEvent: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const events = data.calendarGroupEvents[groupId] ?? [];
      const sorted = [...events].sort((a, b) =>
        String(a.startsAt).localeCompare(String(b.startsAt))
      );
      const event = sorted[0];
      if (!event) {
        sendError(toResponse(res), 404, 'Calendar event not found');
        return;
      }
      sendJson(toResponse(res), 200, event);
    },
    getGroupCalendarEvent: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const calendarId = getParamValue(context.request.params, 'calendarId');
      const events = data.calendarGroupEvents[groupId] ?? [];
      const event = events.find((entry) => entry.id === calendarId);
      if (!event) {
        sendError(toResponse(res), 404, 'Calendar event not found');
        return;
      }
      sendJson(toResponse(res), 200, event);
    },
    followGroupCalendarEvent: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const calendarId = getParamValue(context.request.params, 'calendarId');
      const events = data.calendarGroupEvents[groupId] ?? [];
      const event = events.find((entry) => entry.id === calendarId);
      if (!event) {
        sendError(toResponse(res), 404, 'Calendar event not found');
        return;
      }
      sendJson(toResponse(res), 200, event);
    },
    createGroupCalendarEvent: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const body = context.request.body as Record<string, unknown> | undefined;
      if (!groupId) {
        sendError(toResponse(res), 400, 'Missing groupId');
        return;
      }
      calendarCounter += 1;
      const eventId = `cal_grp_mock_${calendarCounter}`;
      const event = groupCalendarEvent(eventId, groupId, body);
      if (!data.calendarGroupEvents[groupId]) {
        data.calendarGroupEvents[groupId] = [];
      }
      data.calendarGroupEvents[groupId].push(event);
      sendJson(toResponse(res), 200, event);
    },
    updateGroupCalendarEvent: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const calendarId = getParamValue(context.request.params, 'calendarId') ?? '';
      const body = context.request.body as Record<string, unknown> | undefined;
      const events = data.calendarGroupEvents[groupId] ?? [];
      const event = events.find((entry) => entry.id === calendarId);
      if (!event) {
        sendError(toResponse(res), 404, 'Calendar event not found');
        return;
      }
      if (typeof body?.title === 'string') event.title = body.title;
      if (typeof body?.description === 'string') event.description = body.description;
      if (typeof body?.category === 'string') event.category = body.category;
      if (typeof body?.startsAt === 'string') event.startsAt = body.startsAt;
      if (typeof body?.endsAt === 'string') event.endsAt = body.endsAt;
      sendJson(toResponse(res), 200, event);
    },
    deleteGroupCalendarEvent: (c, _req, res) => {
      const context = toContext(c);
      const groupId = getParamValue(context.request.params, 'groupId') ?? '';
      const calendarId = getParamValue(context.request.params, 'calendarId') ?? '';
      const events = data.calendarGroupEvents[groupId] ?? [];
      const index = events.findIndex((entry) => entry.id === calendarId);
      if (index === -1) {
        sendError(toResponse(res), 404, 'Calendar event not found');
        return;
      }
      events.splice(index, 1);
      sendJson(toResponse(res), 200, { status: 'success' });
    },
    getInviteMessages: (c, _req, res) => {
      const context = toContext(c);
      const userId = getParamValue(context.request.params, 'userId');
      const messageType = getParamValue(context.request.params, 'messageType');
      const matches = data.inviteMessages.filter(
        (entry) => entry.userId === userId && entry.messageType === messageType
      );
      sendJson(toResponse(res), 200, matches);
    },
    getInviteMessage: (c, _req, res) => {
      const context = toContext(c);
      const userId = getParamValue(context.request.params, 'userId');
      const messageType = getParamValue(context.request.params, 'messageType');
      const slotValue = getParamValue(context.request.params, 'slot');
      const slot = slotValue ? Number(slotValue) : NaN;
      const match = data.inviteMessages.find(
        (entry) =>
          entry.userId === userId && entry.messageType === messageType && entry.slot === slot
      );
      if (!match) {
        sendError(toResponse(res), 404, 'Invite message not found');
        return;
      }
      sendJson(toResponse(res), 200, match);
    },
    createThing: (_c, _req, res) => {
      sendJson(toResponse(res), 200, { ok: true });
    },
    notFound: (_c, _req, res) => {
      sendError(toResponse(res), 404, 'Not found');
    },
    validationFail: (c, _req, res) => {
      const context = toContext(c);
      sendError(toResponse(res), 400, 'Validation failed', context.validation.errors);
    },
    postResponseHandler: (c, _req, res: ServerResponse) => {
      const response = res as ResponseCarrier;
      const payload: unknown = response.__mockPayload ?? c.response;
      const statusCode = response.__mockStatus ?? response.statusCode;
      const operation = c.operation;
      if (payload !== undefined && operation) {
        const validation = c.api.validateResponse(payload, operation, statusCode);
        const errors = validation.errors?.filter(
          (error) => !isIgnoredValidationNoise(operation.operationId, error)
        );
        if (errors?.length) {
          console.warn(
            `[mock] Response validation failed for ${operation.operationId} (${statusCode})`,
            errors
          );
        }
      }
    },
  };

  api.register(filterHandlers(handlers, operationIds));

  await api.init();

  const server = createServer((req, res) => {
    void (async () => {
      try {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? '127.0.0.1'}`);
        const body = await readBody(req);
        const request: OpenApiRequest = {
          method: req.method ?? 'GET',
          path: url.pathname,
          query: parseQuery(url),
          headers: normalizeHeaders(req.headers),
          body,
        };
        await api.handleRequest(request, req, res);
      } catch (err) {
        sendJson(toResponse(res), 500, {
          error: 'Mock server error',
          message: (err as Error).message,
        });
      }
    })();
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    data,
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    },
  };
}
