import { callOperation } from './client.js';
import { getSpecIndex } from './spec.js';

export interface ReadToolOptions {
  fields?: string[];
  compact?: boolean;
  maxArrayLength?: number;
  includeMeta?: boolean;
  page?: {
    enabled?: boolean;
    size?: number;
    maxPages?: number;
    maxItems?: number;
    offset?: number;
  };
}

interface PageInfo {
  pages: number;
  items: number;
  pageSize: number;
  offsetStart: number;
  truncated: boolean;
}

interface ReadOperationResult {
  data: unknown;
  url?: string;
  page?: PageInfo;
}

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

interface PaginatedObjectData {
  results: JsonValue[];
  hasNext?: boolean;
}

function pickPaginatedResults(record: Record<string, unknown>): JsonValue[] | null {
  if (Array.isArray(record.results)) return record.results as JsonValue[];
  if (Array.isArray(record.posts)) return record.posts as JsonValue[];
  return null;
}

function pickFields(value: JsonValue, fields: string[]): JsonValue {
  if (Array.isArray(value)) {
    return value.map((entry) => pickFields(entry, fields));
  }
  if (!value || typeof value !== 'object') return value;
  const out: Record<string, JsonValue> = {};
  for (const key of fields) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      out[key] = value[key];
    }
  }
  return out;
}

function pruneArrays(value: JsonValue, maxArrayLength: number, depth = 0): JsonValue {
  if (Array.isArray(value)) {
    const sliced = value.slice(0, maxArrayLength);
    if (depth >= 2) return sliced;
    return sliced.map((entry) => pruneArrays(entry, maxArrayLength, depth + 1));
  }
  if (!value || typeof value !== 'object') return value;
  if (depth >= 3) return value;
  const out: Record<string, JsonValue> = {};
  for (const [key, entry] of Object.entries(value)) {
    out[key] = pruneArrays(entry, maxArrayLength, depth + 1);
  }
  return out;
}

export function shapeReadData(data: unknown, options?: ReadToolOptions): unknown {
  let shaped: JsonValue = data as JsonValue;
  if (options?.fields && options.fields.length > 0) {
    shaped = pickFields(shaped, options.fields);
  }
  if (options?.compact) {
    const candidate = options.maxArrayLength ?? 200;
    const max = candidate > 0 ? Math.floor(candidate) : 200;
    shaped = pruneArrays(shaped, max);
  }
  return shaped;
}

function getPaginatedObjectData(data: unknown): PaginatedObjectData | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const record = data as Record<string, unknown>;
  const results = pickPaginatedResults(record);
  if (!results) return null;
  return {
    results,
    hasNext: typeof record.hasNext === 'boolean' ? record.hasNext : undefined,
  };
}

function getPageBatch(data: unknown): PaginatedObjectData | null {
  if (Array.isArray(data)) return { results: data as JsonValue[] };
  return getPaginatedObjectData(data);
}

function normalizeParams(params: Record<string, unknown>): Record<string, unknown> {
  const next = { ...params };
  if (next.number !== undefined && next.n === undefined) {
    next.n = next.number;
    delete next.number;
  }
  return next;
}

async function resolvePageSize(
  operationId: string,
  params: Record<string, unknown>,
  requested?: number
): Promise<number> {
  const { operations } = await getSpecIndex();
  const op = operations.get(operationId);
  const n = op?.parameters.find((p) => p.in === 'query' && p.name === 'n');
  if (!n || !op?.parameters.some((p) => p.in === 'query' && p.name === 'offset')) {
    throw new Error(
      `Pagination not supported for ${operationId}; requires offset + n query params.`
    );
  }
  const schema = n.schema;
  const maximum =
    schema &&
    typeof schema === 'object' &&
    'maximum' in schema &&
    typeof schema.maximum === 'number'
      ? schema.maximum
      : undefined;
  const size =
    requested ?? (typeof params.n === 'number' ? params.n : Math.min(100, maximum ?? 100));
  if (maximum !== undefined && size > maximum) {
    throw new Error(`${operationId} allows at most ${maximum} items per page.`);
  }
  return size;
}

function shouldPaginate(page: ReadToolOptions['page'] | undefined): boolean {
  return Boolean(page && page.enabled !== false);
}

function canContinuePaging(
  pages: number,
  maxPages: number,
  items: number,
  maxItems: number
): boolean {
  return pages < maxPages && items < maxItems;
}

function buildReadResponse(input: {
  data: unknown;
  options?: ReadToolOptions;
  url?: string;
  page?: PageInfo;
}): ReadOperationResult {
  if (input.options?.includeMeta) {
    const out: ReadOperationResult = { data: input.data, url: input.url };
    if (input.page) out.page = input.page;
    return out;
  }

  const out: ReadOperationResult = { data: input.data };
  if (input.page) out.page = input.page;
  return out;
}

async function callReadOperationSingle(
  operationId: string,
  params: Record<string, unknown>,
  options?: ReadToolOptions
): Promise<ReadOperationResult> {
  const result = await callOperation({ operationId, params });
  const data = shapeReadData(result.data, options);
  return buildReadResponse({ data, options, url: result.url });
}

function pagingLimits(
  page: ReadToolOptions['page'],
  params: Record<string, unknown>,
  pageSize: number
) {
  const maxPages = page?.maxPages ?? 10;
  const maxItems = page?.maxItems ?? pageSize * maxPages;
  const startOffset = page?.offset ?? (typeof params.offset === 'number' ? params.offset : 0);
  return { maxPages, maxItems, startOffset };
}

async function callReadOperationPaginated(
  operationId: string,
  params: Record<string, unknown>,
  options?: ReadToolOptions
): Promise<ReadOperationResult> {
  const page = options?.page;
  const pageSize = await resolvePageSize(operationId, params, page?.size);
  const { maxPages, maxItems, startOffset } = pagingLimits(page, params, pageSize);

  const collected: JsonValue[] = [];
  let offset = startOffset;
  let pages = 0;
  let truncated = false;
  let firstUrl: string | undefined;

  while (canContinuePaging(pages, maxPages, collected.length, maxItems)) {
    const pageParams = { ...params, offset, n: pageSize };
    const result = await callOperation({ operationId, params: pageParams });
    firstUrl ??= result.url;

    const pageBatch = getPageBatch(result.data);
    if (!pageBatch) {
      const data = shapeReadData(result.data, options);
      return buildReadResponse({ data, options, url: result.url });
    }

    const batch = pageBatch.results;
    collected.push(...batch);
    pages += 1;

    // Some endpoints tell us exactly when their final page is full.
    if (pageBatch.hasNext === false) break;
    if (pageBatch.hasNext === undefined && batch.length < pageSize) break;
    if (!batch.length || !canContinuePaging(pages, maxPages, collected.length, maxItems)) {
      truncated = true;
      break;
    }
    // World favorites combine two slices, each with its own limit of n (see docs/spec-drift.md).
    offset += operationId === 'getFavoritedWorlds' ? pageSize : batch.length;
  }

  const sliced = collected.slice(0, maxItems);
  const data = shapeReadData(sliced, options);
  const pageInfo: PageInfo = {
    pages,
    items: sliced.length,
    pageSize,
    offsetStart: startOffset,
    truncated: truncated || collected.length > sliced.length,
  };

  return buildReadResponse({ data, options, url: firstUrl, page: pageInfo });
}

export async function callReadOperation(
  operationId: string,
  params: Record<string, unknown>,
  options?: ReadToolOptions
): Promise<ReadOperationResult> {
  const normalizedParams = normalizeParams(params);
  if (!shouldPaginate(options?.page)) {
    return callReadOperationSingle(operationId, normalizedParams, options);
  }

  return callReadOperationPaginated(operationId, normalizedParams, options);
}
