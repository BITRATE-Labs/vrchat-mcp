import { withVrcxDb, type VrcxDb } from './db.js';
import {
  asInt,
  asString,
  instanceSessions,
  type InstanceSession,
  type VrcxOptions,
  resolveDbOrError,
  resolveTarget,
  safeIso,
  type ResolveMode,
  type VrcxServiceError,
} from './shared.js';

function lastKnownName(db: VrcxDb, userId: string | null): string | null {
  if (!userId) return null;
  try {
    const nameRow = db
      .prepare(
        'SELECT display_name as displayName FROM gamelog_join_leave WHERE user_id = ? ORDER BY id DESC LIMIT 1'
      )
      .get(userId) as { displayName?: unknown } | undefined;
    return asString(nameRow?.displayName);
  } catch {
    return null;
  }
}

interface RelationshipQuery extends VrcxOptions {
  userId?: string;
  displayName?: string;
}

function relationshipFilter(db: VrcxDb, input: RelationshipQuery) {
  const target = resolveTarget(db, { userId: input.userId, displayName: input.displayName });
  if (target.where.kind === 'none') {
    return {
      ok: false,
      status: 'invalid_input',
      reason: 'Provide userId or displayName.',
    } as const satisfies VrcxServiceError;
  }

  const queryWhere =
    target.where.kind === 'userId'
      ? { sql: 'user_id = ?', value: target.where.value! }
      : { sql: 'display_name = ?', value: target.where.value! };
  return { ok: true, target, queryWhere } as const;
}

export function getUserRelationshipSummary(input: RelationshipQuery): Promise<
  | {
      ok: true;
      query: { userId?: string; displayName?: string };
      resolvedBy: ResolveMode;
      resolvedUserId: string | null;
      displayName: string | null;
      lastSeen: string | null;
      joinCount: number;
      timeSpentMs: number;
      timeSpentHours: number;
      hasData: boolean;
    }
  | VrcxServiceError
> {
  const resolved = resolveDbOrError(input);
  if (!resolved.ok) return Promise.resolve(resolved);

  return Promise.resolve(
    withVrcxDb(resolved.dbPath, (db) => {
      const lookup = relationshipFilter(db, input);
      if (!lookup.ok) return lookup;
      const { target, queryWhere } = lookup;

      const statsRow = db
        .prepare(
          `SELECT
           MAX(created_at) as lastSeen,
           SUM(CASE WHEN type = 'OnPlayerLeft' THEN COALESCE(time, 0) ELSE 0 END) as timeSpentMs,
           COUNT(DISTINCT location) as joinCount
         FROM gamelog_join_leave
         WHERE ${queryWhere.sql}
           AND location != ''
           AND location != 'traveling'`
        )
        .get(queryWhere.value) as
        { lastSeen?: unknown; timeSpentMs?: unknown; joinCount?: unknown } | undefined;

      const lastDisplayName = lastKnownName(db, target.resolvedUserId);

      const lastSeen = safeIso(statsRow?.lastSeen);
      const timeSpentMs = Math.max(0, asInt(statsRow?.timeSpentMs) ?? 0);
      const joinCount = Math.max(0, asInt(statsRow?.joinCount) ?? 0);
      const timeSpentHours = timeSpentMs / 1000 / 60 / 60;
      const hasData = Boolean(lastSeen) || timeSpentMs > 0 || joinCount > 0;

      return {
        ok: true,
        query: {
          userId: asString(input.userId) ?? undefined,
          displayName: asString(input.displayName) ?? undefined,
        },
        resolvedBy: target.resolvedBy,
        resolvedUserId: target.resolvedUserId,
        displayName: lastDisplayName ?? target.displayName,
        lastSeen,
        joinCount,
        timeSpentMs,
        timeSpentHours,
        hasData,
      };
    })
  );
}

export function listUserRelationshipSessions(
  input: RelationshipQuery & { limit?: number }
): Promise<
  | {
      ok: true;
      query: { userId?: string; displayName?: string };
      resolvedBy: ResolveMode;
      resolvedUserId: string | null;
      total: number;
      limit: number;
      truncated: boolean;
      sessions: (InstanceSession & { displayName?: string })[];
    }
  | VrcxServiceError
> {
  const resolved = resolveDbOrError(input);
  if (!resolved.ok) return Promise.resolve(resolved);

  const limit = typeof input.limit === 'number' ? Math.floor(input.limit) : 50;

  return Promise.resolve(
    withVrcxDb(resolved.dbPath, (db) => {
      const lookup = relationshipFilter(db, input);
      if (!lookup.ok) return lookup;
      const { target, queryWhere } = lookup;

      const rows = db
        .prepare(
          `SELECT id as rowId, created_at as createdAt, display_name as displayName, location, time as durationMs
         FROM gamelog_join_leave
         WHERE type = 'OnPlayerLeft'
           AND ${queryWhere.sql}
           AND location != ''
           AND location != 'traveling'
         ORDER BY id DESC
         LIMIT ?`
        )
        .all(queryWhere.value, limit) as Record<string, unknown>[];

      const sessions = instanceSessions(db, rows, 'relationship');

      return {
        ok: true,
        query: {
          userId: asString(input.userId) ?? undefined,
          displayName: asString(input.displayName) ?? undefined,
        },
        resolvedBy: target.resolvedBy,
        resolvedUserId: target.resolvedUserId,
        total: sessions.length,
        limit,
        truncated: sessions.length >= limit,
        sessions,
      };
    })
  );
}
