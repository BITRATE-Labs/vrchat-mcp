const UNSAFE_QUERY_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseQuery(url: URL): Record<string, string | string[]> | undefined {
  const result = new Map<string, string | string[]>();
  for (const key of url.searchParams.keys()) {
    if (UNSAFE_QUERY_KEYS.has(key)) continue;
    const values = url.searchParams.getAll(key);
    if (values.length === 0) continue;
    result.set(key, values.length === 1 ? values[0] : values);
  }
  return result.size ? Object.fromEntries(result) : undefined;
}

export function firstValue(value: unknown): unknown {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseNumber(value: unknown): number | undefined {
  const candidate = firstValue(value);
  if (typeof candidate === 'number' && Number.isFinite(candidate)) {
    return Math.floor(candidate);
  }
  if (candidate === undefined || candidate === null) return undefined;
  if (typeof candidate !== 'string') return undefined;
  const parsed = Number(candidate);
  if (!Number.isFinite(parsed)) return undefined;
  return Math.floor(parsed);
}

export function parseBoolean(value: unknown): boolean | undefined {
  const candidate = firstValue(value);
  if (typeof candidate === 'boolean') return candidate;
  if (candidate === undefined || candidate === null) return undefined;
  if (typeof candidate !== 'string') return undefined;
  const normalized = candidate.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
  if (['false', '0', 'no', 'off'].includes(normalized)) return false;
  return undefined;
}

export function getQueryValue(query: unknown, key: string): unknown {
  if (!query || typeof query !== 'object') return undefined;
  return (query as Record<string, unknown>)[key];
}

export function getParamValue(params: unknown, key: string): string | undefined {
  if (!params || typeof params !== 'object') return undefined;
  const value = (params as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : undefined;
}

function pageSize(query: unknown, total: number): number {
  return (
    parseNumber(getQueryValue(query, 'n')) ?? parseNumber(getQueryValue(query, 'number')) ?? total
  );
}

export function applyPagination<T>(items: T[], query: unknown): T[] {
  return applyPaginatedList(items, query).results;
}

export function applyPaginatedList<T>(
  items: T[],
  query: unknown
): { results: T[]; totalCount: number; hasNext: boolean } {
  const offset = parseNumber(getQueryValue(query, 'offset')) ?? 0;
  const limit = pageSize(query, items.length);
  const results = items.slice(offset, offset + limit);
  return {
    results,
    totalCount: items.length,
    hasNext: offset + limit < items.length,
  };
}

export function applyCursorPage<T>(
  items: T[],
  query: unknown
): { results: T[]; nextCursor: string } {
  const cursor = firstValue(getQueryValue(query, 'nextCursor'));
  const offset =
    typeof cursor === 'string' ? (parseNumber(cursor.replace(/^mock-cursor-/, '')) ?? 0) : 0;
  const limit = pageSize(query, items.length);
  const results = items.slice(offset, offset + limit);
  const nextOffset = offset + results.length;
  return {
    results,
    nextCursor: nextOffset < items.length ? `mock-cursor-${nextOffset}` : '',
  };
}

export function applySearch<T>(
  items: T[],
  query: unknown,
  keys: (keyof T)[],
  param = 'search'
): T[] {
  const term = firstValue(getQueryValue(query, param));
  if (typeof term !== 'string' || !term) return items;
  const normalized = term.toLowerCase();
  return items.filter((item) =>
    keys.some((key) => {
      const value = item[key];
      if (typeof value !== 'string') return false;
      return value.toLowerCase().includes(normalized);
    })
  );
}
