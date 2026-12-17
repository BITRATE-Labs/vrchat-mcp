import type { z } from 'zod';
import type { AssetPagingSchema, AssetQuerySchema } from '../../models/common.js';
import { nonEmptyString } from '../../utils/strings.js';

const DEFAULT_PAGE_SIZE = 50;
const DEFAULT_MAX_PAGES = 5;

export function assetPage(input: z.infer<typeof AssetPagingSchema>) {
  return {
    enabled: true,
    size: typeof input.pageSize === 'number' ? Math.floor(input.pageSize) : DEFAULT_PAGE_SIZE,
    maxPages: typeof input.maxPages === 'number' ? Math.floor(input.maxPages) : DEFAULT_MAX_PAGES,
    maxItems: typeof input.maxItems === 'number' ? Math.floor(input.maxItems) : undefined,
    offset: typeof input.offset === 'number' ? Math.floor(input.offset) : undefined,
  };
}

export function assetFilters(input: z.infer<typeof AssetQuerySchema>) {
  return {
    featured: input.featured,
    sort: nonEmptyString(input.sort),
    order: nonEmptyString(input.order),
    tag: nonEmptyString(input.tag),
    notag: nonEmptyString(input.notag),
    releaseStatus: nonEmptyString(input.releaseStatus),
    maxUnityVersion: nonEmptyString(input.maxUnityVersion),
    minUnityVersion: nonEmptyString(input.minUnityVersion),
    platform: nonEmptyString(input.platform),
  };
}
