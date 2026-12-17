import { assetPage, assetFilters } from '../api/assetQuery.js';
import type { z } from 'zod';
import { callReadOperationParsed } from '../api/client.js';
import { buildCacheKey, cacheConfig, cacheManager } from '../cache.js';
import {
  buildWorldSummary,
  normalizeWorldName,
  type WorldFavoritesInput,
  type WorldInstancesSummary,
  type WorldResolution,
  type WorldSearchInput,
  type WorldSummary,
} from '../../models/worlds.js';
import type { schemas } from '../../generated/vrchat-schemas.js';
import { nonEmptyString } from '../../utils/strings.js';

const CACHE_TTL_MS = cacheConfig.groupsTtlMs;
const CACHE_STALE_TTL_MS = cacheConfig.groupsStaleTtlMs;
const INSTANCE_TTL_MS = cacheConfig.notificationsTtlMs;
const INSTANCE_STALE_TTL_MS = cacheConfig.notificationsStaleTtlMs;

type WorldRecord = Partial<z.infer<typeof schemas.World>>;
type WorldListRequest =
  | { operation: 'searchWorlds'; input: WorldSearchInput }
  | { operation: 'getFavoritedWorlds'; input: WorldFavoritesInput };

async function fetchWorldProfileCached(
  worldId: string,
  ttlMs = CACHE_TTL_MS,
  staleTtlMs = CACHE_STALE_TTL_MS
) {
  const cacheKey = buildCacheKey('worlds:profile', { worldId });
  return await cacheManager.getOrSetStale(
    cacheKey,
    ttlMs,
    staleTtlMs,
    ['worlds', 'worlds:profile'],
    async () => {
      const result = await callReadOperationParsed('getWorld', { worldId });
      return result.data;
    }
  );
}

function applyWorldSummaryOptions(
  summary: WorldSummary,
  input: { includeTags?: boolean; includeAiUsage?: boolean }
): WorldSummary {
  const result = { ...summary };
  if (input.includeAiUsage) {
    const labels = summary.tags?.filter((tag) => tag.startsWith('ai_'));
    if (labels?.length) result.aiLabels = labels;
  } else {
    delete result.aiDisclosure;
  }
  if (!input.includeTags) delete result.tags;
  return result;
}

function extractAccessType(location: string | undefined): string {
  if (!location) return 'unknown';
  if (location.includes('~group(') || location.includes('~groupAccessType')) {
    return 'group';
  }
  if (location.includes('~private')) return 'private';
  if (location.includes('~friends')) return 'friends';
  if (location.includes('~hidden')) return 'hidden';
  if (location.includes('~public')) return 'public';
  return location.includes('~') ? 'custom' : 'public';
}

function extractRegion(location: string | undefined): string | undefined {
  if (!location) return undefined;
  const match = /~region\(([^)]+)\)/i.exec(location);
  if (!match) return undefined;
  return match[1];
}

function summarizeInstances(raw: WorldRecord['instances']): WorldInstancesSummary {
  if (!Array.isArray(raw)) {
    return {
      totalInstances: 0,
      totalOccupants: 0,
      countsByAccess: {},
      countsByRegion: {},
    };
  }
  let totalInstances = 0;
  let totalOccupants = 0;
  const countsByAccess: Record<string, number> = {};
  const countsByRegion: Record<string, number> = {};

  for (const entry of raw) {
    if (!Array.isArray(entry) || entry.length === 0) continue;
    totalInstances += 1;
    const location = typeof entry[0] === 'string' ? entry[0] : undefined;
    const occupants = typeof entry[1] === 'number' ? entry[1] : 0;
    totalOccupants += occupants;

    const access = extractAccessType(location);
    countsByAccess[access] = (countsByAccess[access] ?? 0) + 1;

    const region = extractRegion(location);
    if (region) {
      countsByRegion[region] = (countsByRegion[region] ?? 0) + 1;
    }
  }

  return {
    totalInstances,
    totalOccupants,
    countsByAccess,
    countsByRegion,
  };
}

async function listWorlds({ operation, input }: WorldListRequest) {
  const page = assetPage(input);
  const { size: pageSize, maxPages, maxItems, offset } = page;
  const params = {
    search: operation === 'searchWorlds' ? input.query : nonEmptyString(input.query),
    n: pageSize,
    offset,
    ...assetFilters(input),
    ...(operation === 'getFavoritedWorlds' ? { userId: nonEmptyString(input.userId) } : {}),
  };

  // Cache the raw page. Tags and AI labels are selected independently for each caller.
  const scope = operation === 'searchWorlds' ? 'worlds:search' : 'worlds:favorites';
  const { value, stale } = await cacheManager.getOrSetStale(
    buildCacheKey(scope, { ...params, maxPages, maxItems }),
    CACHE_TTL_MS,
    CACHE_STALE_TTL_MS,
    ['worlds', scope],
    async () => {
      const result = await callReadOperationParsed(operation, params, { page });
      return { worlds: result.data, page: result.page };
    }
  );
  const summaries = value.worlds
    .map(buildWorldSummary)
    .filter((entry): entry is WorldSummary => Boolean(entry));

  return {
    worlds: summaries.map((summary) => applyWorldSummaryOptions(summary, input)),
    page: value.page,
    stale,
  };
}

export function searchWorlds(input: WorldSearchInput) {
  return listWorlds({ operation: 'searchWorlds', input });
}

export function listFavoriteWorlds(input: WorldFavoritesInput) {
  return listWorlds({ operation: 'getFavoritedWorlds', input });
}

export async function resolveWorldId(args: {
  worldId?: string;
  name?: string;
}): Promise<WorldResolution> {
  const worldId = typeof args.worldId === 'string' ? args.worldId : undefined;
  if (worldId) return { ok: true, worldId, resolvedBy: 'id' };
  const name = typeof args.name === 'string' ? args.name : undefined;
  if (!name) {
    return {
      ok: false,
      reason: 'Provide worldId or name.',
      status: 'not_found',
      nextSteps: ['vrchat_worlds_search'],
    };
  }

  const searchResult = await searchWorlds({
    query: name,
    pageSize: 50,
    maxPages: 1,
    maxItems: 50,
  });
  const normalized = normalizeWorldName(name);
  const matches = searchResult.worlds.filter(
    (world) => normalizeWorldName(world.name) === normalized
  );

  if (matches.length === 1) {
    return { ok: true, worldId: matches[0].worldId, resolvedBy: 'name' };
  }

  const reason =
    matches.length === 0
      ? `No world found matching "${name}".`
      : `Multiple worlds matched "${name}".`;
  return {
    ok: false,
    reason,
    status: 'not_found',
    nextSteps: ['vrchat_worlds_search'],
  };
}

export async function getWorldProfile(
  worldId: string,
  ttlMs = CACHE_TTL_MS,
  staleTtlMs = CACHE_STALE_TTL_MS
): Promise<{ world: WorldRecord | null; stale: boolean }> {
  const result = await fetchWorldProfileCached(worldId, ttlMs, staleTtlMs);
  return { world: result.value, stale: result.stale };
}

export async function getWorldInstancesOverview(
  worldId: string
): Promise<{ summary: WorldInstancesSummary; stale: boolean }> {
  const result = await fetchWorldProfileCached(worldId, INSTANCE_TTL_MS, INSTANCE_STALE_TTL_MS);
  const world = result.value;
  const summary = summarizeInstances(world?.instances);
  return { summary, stale: result.stale };
}
