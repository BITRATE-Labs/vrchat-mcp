import { z } from 'zod';
import { callReadOperation } from '../../core/readTools.js';
import {
  DiscoveredInstanceSchema,
  InstanceOptionsOutputSchema,
  type InstanceDiscoveryInput,
} from '../../models/instances.js';
import { callReadOperationParsed, type ReadOperationData } from '../api/client.js';
import { buildCacheKey, cacheConfig, cacheManager } from '../cache.js';

const INSTANCE_TTL_MS = cacheConfig.notificationsTtlMs;
const INSTANCE_STALE_TTL_MS = cacheConfig.notificationsStaleTtlMs;

type InstanceRecord = ReadOperationData<'getInstance'>;

const optionState = { deleted: z.boolean().optional() };
const optionsResponse = z.object({
  categories: InstanceOptionsOutputSchema.shape.categories.element.extend(optionState).array(),
  vibes: InstanceOptionsOutputSchema.shape.vibes.element.extend(optionState).array(),
});

export async function getInstanceOptions() {
  const { data } = await callReadOperation('getInstanceOptions', {});
  const { categories, vibes } = optionsResponse.parse(data);
  return InstanceOptionsOutputSchema.parse({
    categories: categories.filter((item) => !item.deleted),
    vibes: vibes.filter((item) => !item.deleted),
  });
}

const discoveryResponse = z.object({
  instances: DiscoveredInstanceSchema.extend({
    world: z.object({ name: z.string().optional() }).nullish(),
    n_users: DiscoveredInstanceSchema.shape.userCount,
  }).array(),
});

export async function discoverInstances(input: InstanceDiscoveryInput) {
  const { limit, worldIds, groupIds, categoryId, vibeIds, ...filters } = input;
  if (
    filters.minOccupants !== undefined &&
    filters.maxOccupants !== undefined &&
    filters.minOccupants > filters.maxOccupants
  ) {
    throw new Error('minOccupants cannot exceed maxOccupants.');
  }
  // This endpoint reorders its results on each call and has no offset.
  const { data } = await callReadOperation('discoverInstances', {
    ...filters,
    n: limit,
    worldId: worldIds,
    groupId: groupIds,
    category: categoryId,
    vibe: vibeIds,
  });
  const { instances } = discoveryResponse.parse(data);
  return {
    instances: instances.map(({ world, n_users, ...instance }) => ({
      ...instance,
      worldName: world?.name ?? instance.worldName,
      launchUrl: `https://vrchat.com/home/launch?${new URLSearchParams({
        worldId: instance.worldId,
        instanceId: instance.instanceId,
      }).toString()}`,
      userCount: instance.userCount ?? n_users,
    })),
  };
}

export async function getInstanceDetails(
  worldId: string,
  instanceId: string
): Promise<{ instance: InstanceRecord | null; stale: boolean }> {
  const cacheKey = buildCacheKey('instances:get', { worldId, instanceId });
  const tags = ['instances', `instances:${worldId}`];
  const { value, stale } = await cacheManager.getOrSetStale(
    cacheKey,
    INSTANCE_TTL_MS,
    INSTANCE_STALE_TTL_MS,
    tags,
    async () => {
      const result = await callReadOperationParsed('getInstance', { worldId, instanceId });
      return result.data ?? null;
    }
  );
  return { instance: value, stale };
}
