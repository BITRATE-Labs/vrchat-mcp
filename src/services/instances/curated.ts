import { z } from 'zod';
import { callOperation } from '../../core/client.js';
import {
  CreatedInstanceSchema,
  type InstanceAnnouncementInput,
  type InstanceCreateInput,
  type InstanceCreateRequest,
  type InstanceLinkEventInput,
} from '../../models/instances.js';
import { checkGroupAllowed } from '../groups/allowlist.js';
import { callReadOperationParsed } from '../api/client.js';
import { cacheManager } from '../cache.js';

export type InstanceCreatePreparation =
  { ok: true; request: InstanceCreateRequest } | { ok: false; reason: string };

type OwnerIdResolution = { ok: true; ownerId: string | null } | { ok: false; reason: string };

const instanceLinkLocks = new Map<string, Promise<unknown>>();

function withInstanceLinkLock<T>(location: string, run: () => Promise<T>): Promise<T> {
  const prior = instanceLinkLocks.get(location) ?? Promise.resolve();
  const result = prior.then(run, run);
  const settled = result.then(
    () => undefined,
    () => undefined
  );
  instanceLinkLocks.set(location, settled);
  void settled.then(() => {
    if (instanceLinkLocks.get(location) === settled) instanceLinkLocks.delete(location);
  });
  return result;
}

function validateCanRequestInvite(input: InstanceCreateInput): InstanceCreatePreparation | null {
  if (input.canRequestInvite !== true || input.type === 'private') return null;
  return {
    ok: false,
    reason: `canRequestInvite cannot be true when type="${input.type}". Use type="private", or omit canRequestInvite or set it to false.`,
  };
}

function resolveOwnerId(input: InstanceCreateInput): OwnerIdResolution {
  if (input.type === 'group') {
    const groupId = input.groupId ?? input.ownerId ?? null;
    if (!groupId) {
      return { ok: false, reason: 'groupId (or ownerId) is required when type=group.' };
    }
    const allowed = checkGroupAllowed(groupId);
    if (!allowed.ok) {
      return { ok: false, reason: allowed.reason };
    }
    return { ok: true, ownerId: groupId };
  }

  if (input.groupId) {
    return { ok: false, reason: 'groupId is only valid when type=group.' };
  }
  return { ok: true, ownerId: input.ownerId ?? null };
}

function applyInstanceAccessSettings(
  request: InstanceCreateRequest,
  input: InstanceCreateInput
): void {
  if (input.inviteOnly !== undefined) request.inviteOnly = input.inviteOnly;
  if (input.canRequestInvite !== undefined) request.canRequestInvite = input.canRequestInvite;
  if (input.queueEnabled !== undefined) request.queueEnabled = input.queueEnabled;
  if (input.ageGate !== undefined) request.ageGate = input.ageGate;
}

function applyPersistenceSettings(
  request: InstanceCreateRequest,
  input: InstanceCreateInput
): void {
  if (input.instancePersistenceEnabled !== undefined) {
    request.instancePersistenceEnabled = input.instancePersistenceEnabled;
  }
  if (input.playerPersistenceEnabled !== undefined) {
    request.playerPersistenceEnabled = input.playerPersistenceEnabled;
  }
}

function applyOptionalFields(request: InstanceCreateRequest, input: InstanceCreateInput): void {
  if (input.displayName) request.displayName = input.displayName;
  if (input.description !== undefined) request.description = input.description;
  if (input.categoryId) request.categoryId = input.categoryId;
  if (input.vibeIds) request.vibeIds = input.vibeIds;
  if (input.languages) request.languages = input.languages;
  if (input.minimumAvatarPerformance) {
    request.minimumAvatarPerformance = input.minimumAvatarPerformance;
  }
  applyInstanceAccessSettings(request, input);
  if (input.calendarEntryId !== undefined) request.calendarEntryId = input.calendarEntryId;
  applyPersistenceSettings(request, input);
  if (input.closedAt) request.closedAt = input.closedAt;
  if (input.hardClose !== undefined) request.hardClose = input.hardClose;
  if (input.contentSettings) request.contentSettings = input.contentSettings;
}

function applyGroupFields(
  request: InstanceCreateRequest,
  input: InstanceCreateInput
): InstanceCreatePreparation {
  if (input.type === 'group') {
    if (input.groupAccessType) request.groupAccessType = input.groupAccessType;
    if (input.roleIds) request.roleIds = input.roleIds;
    return { ok: true, request };
  }
  if (input.groupAccessType || input.roleIds) {
    return { ok: false, reason: 'groupAccessType and roleIds only apply to group instances.' };
  }
  return { ok: true, request };
}

export function prepareInstanceCreate(input: InstanceCreateInput): InstanceCreatePreparation {
  const canRequestInviteResult = validateCanRequestInvite(input);
  if (canRequestInviteResult) return canRequestInviteResult;

  const ownerResult = resolveOwnerId(input);
  if (!ownerResult.ok) return ownerResult;

  const request: InstanceCreateRequest = {
    worldId: input.worldId,
    type: input.type,
    region: input.region,
  };

  if (ownerResult.ownerId) request.ownerId = ownerResult.ownerId;

  const groupFieldsResult = applyGroupFields(request, input);
  if (!groupFieldsResult.ok) return groupFieldsResult;

  applyOptionalFields(request, input);
  return { ok: true, request };
}

// Preserve usable lookup keys independently if another field is malformed.
const createdIdentity = z.object({
  id: CreatedInstanceSchema.shape.id.catch(undefined),
  instanceId: CreatedInstanceSchema.shape.instanceId.catch(undefined),
  worldId: CreatedInstanceSchema.shape.worldId.catch(undefined),
  location: CreatedInstanceSchema.shape.location.catch(undefined),
});

export async function createInstance(request: InstanceCreateRequest) {
  // callOperation throws on HTTP failures. Once VRChat accepts this write, a
  // response shape change must never turn it into an invitation to create twice.
  const { data } = await callOperation({ operationId: 'createInstance', body: request });
  cacheManager.invalidateByTag(`instances:${request.worldId}`);
  if (request.type === 'group' && request.ownerId) {
    cacheManager.invalidateByTag(`groups:${request.ownerId}`);
  }
  const parsed = CreatedInstanceSchema.safeParse(data);
  if (parsed.success && (parsed.data.location || parsed.data.instanceId || parsed.data.id)) {
    return { status: 'created' as const, instance: parsed.data };
  }
  const identity = createdIdentity.safeParse(data).data;
  return {
    status: 'accepted' as const,
    instance: identity?.location || identity?.instanceId || identity?.id ? identity : null,
    warning:
      'VRChat accepted the creation request but returned incomplete instance details. Check the instance in VRChat before trying again. Do not retry automatically.',
  };
}

async function readOwnedGroupInstance({
  groupId,
  worldId,
  instanceId,
}: Pick<InstanceLinkEventInput, 'groupId' | 'worldId' | 'instanceId'>) {
  // Both link and announce require fresh ownership, even after a preview.
  const { data: instance } = await callReadOperationParsed('getInstance', { worldId, instanceId });
  if (!instance) throw new Error(`Instance ${worldId}:${instanceId} not found.`);
  if (instance.type !== 'group' || instance.ownerId !== groupId) {
    throw new Error(`Instance ${worldId}:${instanceId} is not owned by group ${groupId}.`);
  }
  if (
    (instance.worldId && instance.worldId !== worldId) ||
    (instance.instanceId && instance.instanceId !== instanceId)
  ) {
    throw new Error('VRChat returned a different instance. Check worldId and instanceId.');
  }
  return instance;
}

export async function announceToInstance(input: InstanceAnnouncementInput) {
  const { groupId, worldId, instanceId, send, ...body } = input;
  const allowed = checkGroupAllowed(groupId);
  if (!allowed.ok) throw new Error(allowed.reason);
  if (body.imageVersion !== undefined && !body.imageId) {
    throw new Error('imageVersion requires imageId.');
  }
  const instance = await readOwnedGroupInstance(input);
  const details = {
    groupId,
    location: `${worldId}:${instanceId}`,
    instanceName: instance.displayName ?? instance.name ?? instanceId,
    ...body,
  };
  if (send !== true) return { status: 'preview' as const, ...details };
  await callOperation({
    operationId: 'createInstanceAnnouncement',
    params: { worldId, instanceId },
    body,
  });
  return { status: 'sent' as const, ...details };
}

function invalidateInstanceLinkCaches(input: InstanceLinkEventInput): void {
  cacheManager.invalidateByTag(`instances:${input.worldId}`);
  cacheManager.invalidateByTag(`groups:${input.groupId}`);
}

async function applyInstanceCalendarLink(input: InstanceLinkEventInput) {
  const eventResult = await callReadOperationParsed('getGroupCalendarEvent', {
    groupId: input.groupId,
    calendarId: input.calendarId,
  });
  const event = eventResult.data;
  if (!event) throw new Error(`Calendar event ${input.calendarId} not found.`);
  if (event.ownerId !== input.groupId) {
    throw new Error(
      `Refusing to link calendar event ${input.calendarId}: it is not owned by group ${input.groupId}.`
    );
  }

  const instance = await readOwnedGroupInstance(input);
  const resultDetails = {
    eventTitle: event.title ?? input.calendarId,
    instanceName: instance.displayName ?? instance.name ?? input.instanceId,
  };
  if (instance.calendarEntryId === input.calendarId) {
    invalidateInstanceLinkCaches(input);
    return { status: 'already_linked' as const, ...resultDetails };
  }
  if (instance.calendarEntryId) {
    invalidateInstanceLinkCaches(input);
    throw new Error(
      `Refusing to replace existing calendar link ${instance.calendarEntryId} on instance ${input.worldId}:${input.instanceId}.`
    );
  }

  try {
    const { data } = await callOperation({
      operationId: 'updateInstance',
      params: { worldId: input.worldId, instanceId: input.instanceId },
      body: { calendarEntryId: input.calendarId },
    });
    const link = z.object({ calendarEntryId: z.literal(input.calendarId) }).safeParse(data);
    if (!link.success) {
      return {
        status: 'accepted' as const,
        ...resultDetails,
        warning:
          'VRChat accepted the update but did not confirm the calendar link. Check the instance before trying again. Do not retry automatically.',
      };
    }
  } finally {
    invalidateInstanceLinkCaches(input);
  }
  return { status: 'linked' as const, ...resultDetails };
}

export async function linkInstanceToCalendarEvent(input: InstanceLinkEventInput) {
  const allowed = checkGroupAllowed(input.groupId);
  if (!allowed.ok) throw new Error(allowed.reason);

  return withInstanceLinkLock(`${input.worldId}:${input.instanceId}`, () =>
    applyInstanceCalendarLink(input)
  );
}
