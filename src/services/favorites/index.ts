import { assetPage, assetFilters } from '../api/assetQuery.js';
import {
  type FavoriteAddInput,
  type FavoriteGroupSummary,
  type FavoriteRemoveInput,
  type FavoriteSummary,
  type FavoritesReadInput,
  type FavoritedAvatarSummary,
  toFavoriteGroupSummary,
  toFavoriteSummary,
  toFavoritedAvatarSummary,
} from '../../models/favorites.js';
import { callReadOperationParsed, callWriteOperationParsed } from '../api/client.js';
import { cacheManager } from '../cache.js';
import { nonEmptyString } from '../../utils/strings.js';

interface PageInfo {
  pages: number;
  items: number;
  pageSize: number;
  offsetStart: number;
  truncated: boolean;
}

function compact<T>(
  items: T[],
  map: (item: T) => FavoriteSummary | FavoriteGroupSummary | FavoritedAvatarSummary | null
) {
  return items
    .map(map)
    .filter((entry): entry is NonNullable<ReturnType<typeof map>> => Boolean(entry));
}

export async function listFavorites(input: FavoritesReadInput): Promise<{
  favorites: FavoriteSummary[];
  page?: PageInfo;
}> {
  const page = assetPage(input);
  const result = await callReadOperationParsed(
    'getFavorites',
    {
      type: input.type,
      tag: nonEmptyString(input.tag),
      n: page.size,
      offset: page.offset,
    },
    { page }
  );
  return {
    favorites: compact(result.data, toFavoriteSummary) as FavoriteSummary[],
    page: result.page,
  };
}

export async function listFavoriteGroups(input: FavoritesReadInput): Promise<{
  groups: FavoriteGroupSummary[];
  page?: PageInfo;
}> {
  const page = assetPage(input);
  const result = await callReadOperationParsed(
    'getFavoriteGroups',
    {
      type: input.type,
      userId: input.userId,
      ownerId: input.ownerId,
      n: page.size,
      offset: page.offset,
    },
    { page }
  );
  return {
    groups: compact(result.data, toFavoriteGroupSummary) as FavoriteGroupSummary[],
    page: result.page,
  };
}

export async function getFavoriteGroup(input: FavoritesReadInput): Promise<{
  group: FavoriteGroupSummary | null;
}> {
  if (!input.favoriteGroupType || !input.favoriteGroupName || !input.userId) {
    throw new Error(
      'favoriteGroupType, favoriteGroupName, and userId are required for view="group".'
    );
  }
  const result = await callReadOperationParsed('getFavoriteGroup', {
    favoriteGroupType: input.favoriteGroupType,
    favoriteGroupName: input.favoriteGroupName,
    userId: input.userId,
  });
  return { group: result.data ? toFavoriteGroupSummary(result.data) : null };
}

export async function getFavoriteLimits(): Promise<{ limits: unknown }> {
  const result = await callReadOperationParsed('getFavoriteLimits');
  return { limits: result.data };
}

export async function listFavoritedAvatars(input: FavoritesReadInput): Promise<{
  avatars: FavoritedAvatarSummary[];
  page?: PageInfo;
}> {
  const page = assetPage(input);
  const result = await callReadOperationParsed(
    'getFavoritedAvatars',
    {
      search: nonEmptyString(input.query),
      ...assetFilters(input),
      userId: input.userId,
      n: page.size,
      offset: page.offset,
    },
    { page }
  );
  return {
    avatars: compact(result.data, toFavoritedAvatarSummary) as FavoritedAvatarSummary[],
    page: result.page,
  };
}

export async function addFavorite(
  input: FavoriteAddInput
): Promise<{ favorite: FavoriteSummary | null }> {
  const result = await callWriteOperationParsed('addFavorite', undefined, {
    type: input.type,
    favoriteId: input.targetId,
    tags: input.tags,
  });
  cacheManager.invalidateByTag('worlds:favorites');
  const favorite = result.data ? toFavoriteSummary(result.data) : null;
  return { favorite };
}

export async function removeFavorite(input: FavoriteRemoveInput): Promise<{ result: unknown }> {
  const result = await callWriteOperationParsed('removeFavorite', {
    favoriteId: input.favoriteRecordId,
  });
  cacheManager.invalidateByTag('worlds:favorites');
  return { result: result.data };
}
