import { describe, expect, it } from 'vitest';
import { useMockMcp } from '../helpers/mock-mcp.js';

describe('mcp e2e (mock writes)', () => {
  const mock = useMockMcp({ allowWrites: true, userAgent: 'vrchat-mcp-e2e', timeout: 20000 });
  let instanceLocation: string | null = null;
  let createdEventId: string | null = null;

  async function ensureGroupEvent(): Promise<{ groupId: string; calendarId: string }> {
    if (createdEventId) {
      return { groupId: mock.data.groups[0].id, calendarId: createdEventId };
    }
    const client = mock.client;
    const groupId = mock.data.groups[0]?.id;
    expect(typeof groupId).toBe('string');

    const created = await client.callTool({
      name: 'vrchat_event_create',
      arguments: {
        groupId,
        title: 'Mock Event',
        description: 'Mock description',
        category: 'hangout',
        startsAt: '2025-12-22T20:00:00Z',
        endsAt: '2025-12-22T21:00:00Z',
      },
    });
    const structured = created.structuredContent as { event?: unknown } | undefined;
    const event = structured?.event as { id?: unknown } | undefined;
    const calendarId = typeof event?.id === 'string' ? event.id : undefined;
    if (!calendarId) {
      throw new Error('Expected calendar event id from create.');
    }
    createdEventId = calendarId;
    return { groupId, calendarId };
  }

  async function ensureInstanceLocation(): Promise<string> {
    if (instanceLocation) return instanceLocation;
    const client = mock.client;
    const worldId = mock.data.worlds[0]?.id;
    expect(typeof worldId).toBe('string');

    const created = await client.callTool({
      name: 'vrchat_instance_create',
      arguments: { worldId, type: 'private', region: 'us', displayName: 'Mock Instance' },
    });
    const structured = created.structuredContent as { instance?: unknown } | undefined;
    const instance = structured?.instance as { location?: unknown } | undefined;
    const location = typeof instance?.location === 'string' ? instance.location : undefined;
    if (!location) {
      throw new Error('Expected instance location from createInstance.');
    }
    instanceLocation = location;
    return location;
  }

  it('creates an instance', async () => {
    const location = await ensureInstanceLocation();
    expect(location.length).toBeGreaterThan(0);
  });

  it('invites self', async () => {
    const client = mock.client;
    const location = await ensureInstanceLocation();
    const result = await client.callTool({
      name: 'vrchat_invite_self',
      arguments: { location },
    });
    expect(result).toMatchObject({ structuredContent: { status: 'sent' } });
  });

  it('invites a user', async () => {
    const client = mock.client;
    const location = await ensureInstanceLocation();
    const userId = mock.data.users[1]?.id ?? mock.data.users[0]?.id;
    expect(typeof userId).toBe('string');

    const result = await client.callTool({
      name: 'vrchat_invite_user',
      arguments: { userId, location },
    });
    expect(result).toMatchObject({ structuredContent: { status: 'sent' } });
  });

  it('updates profile', async () => {
    const client = mock.client;
    const result = await client.callTool({
      name: 'vrchat_profile_update',
      arguments: { bio: 'Mock bio update', pronouns: 'they/them' },
    });
    expect(result.isError).not.toBe(true);
    expect(result.structuredContent).toMatchObject({
      user: { bio: 'Mock bio update', pronouns: 'they/them' },
    });
  });

  it('lists upcoming group events', async () => {
    const client = mock.client;
    const groupId = mock.data.groups[0]?.id;
    expect(typeof groupId).toBe('string');
    const result = await client.callTool({
      name: 'vrchat_group_events_upcoming',
      arguments: {
        groupId,
        from: '2025-12-30T00:00:00Z',
        windowHours: 48,
      },
    });
    const structured = result.structuredContent as { totalEvents?: number } | undefined;
    expect((structured?.totalEvents ?? 0) >= 1).toBe(true);
  });

  it('creates, updates, and deletes a group event', async () => {
    const client = mock.client;
    const { groupId, calendarId } = await ensureGroupEvent();

    const updateResult = await client.callTool({
      name: 'vrchat_event_update',
      arguments: { groupId, calendarId, title: 'Updated Event' },
    });
    const updated = updateResult.structuredContent as { event?: { title?: string } };
    expect(updated?.event?.title).toBe('Updated Event');

    const deleteResult = await client.callTool({
      name: 'vrchat_event_delete',
      arguments: { groupId, calendarId, targetKind: 'single_event' },
    });
    expect(deleteResult).toMatchObject({ structuredContent: { status: 'deleted' } });
  });

  it('creates, updates, and deletes a group post end to end', async () => {
    const client = mock.client;
    const groupId = mock.data.groups[0]?.id;
    expect(typeof groupId).toBe('string');

    const created = await client.callTool({
      name: 'vrchat_group_post_create',
      arguments: {
        groupId,
        title: 'Doors open',
        text: 'Come join us.',
        visibility: 'group',
        roleIds: ['grol_e2e'],
      },
    });
    const createdPayload = created.structuredContent as {
      status?: string;
      postId?: string;
      post?: { roleIds?: string[] };
    };
    expect(createdPayload?.status).toBe('created');
    expect(createdPayload?.post?.roleIds).toEqual(['grol_e2e']);
    const postId = typeof createdPayload?.postId === 'string' ? createdPayload.postId : undefined;
    if (!postId) {
      throw new Error('Expected post id from vrchat_group_post_create.');
    }

    // The mock replaces the whole post exactly as VRChat does, so this asserts the merge
    // really preserves roleIds rather than the handler quietly re-adding them.
    const updated = await client.callTool({
      name: 'vrchat_group_post_update',
      arguments: { groupId, postId, text: 'Fixed typo.' },
    });
    const updatedPayload = updated.structuredContent as {
      mergedFromExisting?: boolean;
      post?: { title?: string; text?: string; roleIds?: string[] };
    };
    expect(updatedPayload?.mergedFromExisting).toBe(true);
    expect(updatedPayload?.post?.title).toBe('Doors open');
    expect(updatedPayload?.post?.text).toBe('Fixed typo.');
    expect(updatedPayload?.post?.roleIds).toEqual(['grol_e2e']);

    const deleted = await client.callTool({
      name: 'vrchat_group_post_delete',
      arguments: { groupId, postId },
    });
    expect(deleted).toMatchObject({ structuredContent: { status: 'deleted' } });
  });
});
