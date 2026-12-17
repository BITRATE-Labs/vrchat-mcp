import { parseLocation } from '../friends/match.js';
import { withVrcxDb } from './db.js';
import {
  asInt,
  asString,
  instanceSessions,
  type InstanceSession,
  type VrcxOptions,
  getActiveUserId,
  resolveDbOrError,
  safeIso,
  type VrcxServiceError,
} from './shared.js';

interface RecentActivityOptions extends VrcxOptions {
  daysBack?: number;
  limit?: number;
}

function recentWindow(input: RecentActivityOptions, defaultLimit: number) {
  const daysBack = typeof input.daysBack === 'number' ? Math.floor(input.daysBack) : 14;
  const limit = typeof input.limit === 'number' ? Math.floor(input.limit) : defaultLimit;
  const from = new Date(Date.now() - Math.max(1, daysBack) * 86400000).toISOString();
  return { from, limit };
}

export function listRecentWorldVisits(input: RecentActivityOptions): Promise<
  | {
      ok: true;
      from: string;
      limit: number;
      total: number;
      truncated: boolean;
      visits: {
        rowId: number;
        createdAt: string;
        location: string;
        worldId?: string;
        worldName?: string;
        groupName?: string | null;
        groupId?: string;
        accessType?: string;
        region?: string;
        timeMs?: number;
      }[];
    }
  | VrcxServiceError
> {
  const resolved = resolveDbOrError(input);
  if (!resolved.ok) return Promise.resolve(resolved);

  const { from, limit } = recentWindow(input, 100);

  return Promise.resolve(
    withVrcxDb(resolved.dbPath, (db) => {
      const rows = db
        .prepare(
          `SELECT id as rowId, created_at as createdAt, location, world_id as worldId, world_name as worldName, time as timeMs, group_name as groupName
         FROM gamelog_location
         WHERE created_at >= ?
           AND location != ''
           AND location != 'traveling'
         ORDER BY id DESC
         LIMIT ?`
        )
        .all(from, limit) as Record<string, unknown>[];

      const visits = rows
        .map((row) => {
          const location = asString(row.location);
          if (!location) return null;
          const createdAt = safeIso(row.createdAt) ?? asString(row.createdAt);
          if (!createdAt) return null;
          const parsed = parseLocation(location);
          const timeMs = asInt(row.timeMs);
          return {
            rowId: asInt(row.rowId) ?? 0,
            createdAt,
            location,
            worldId: asString(row.worldId) ?? parsed.worldId,
            worldName: asString(row.worldName) ?? undefined,
            groupName: asString(row.groupName) ?? null,
            groupId: parsed.groupId,
            accessType: parsed.accessType,
            region: parsed.region,
            timeMs: typeof timeMs === 'number' && timeMs >= 0 ? timeMs : undefined,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

      return {
        ok: true,
        from,
        limit,
        total: visits.length,
        truncated: visits.length >= limit,
        visits,
      };
    })
  );
}

export function listRecentInstanceSessionsForActiveUser(input: RecentActivityOptions): Promise<
  | {
      ok: true;
      from: string;
      limit: number;
      total: number;
      truncated: boolean;
      activeUserId: string;
      sessions: InstanceSession[];
    }
  | VrcxServiceError
> {
  const resolved = resolveDbOrError(input);
  if (!resolved.ok) return Promise.resolve(resolved);

  const { from, limit } = recentWindow(input, 50);

  return Promise.resolve(
    withVrcxDb(resolved.dbPath, (db) => {
      const activeUserId = getActiveUserId(db);
      if (!activeUserId) {
        return {
          ok: false,
          status: 'not_available',
          reason: 'VRCX active userId not found (config:lastuserloggedin missing).',
          paths: resolved.paths,
        } satisfies VrcxServiceError;
      }

      const rows = db
        .prepare(
          `SELECT id as rowId, created_at as createdAt, location, time as durationMs
         FROM gamelog_join_leave
         WHERE type = 'OnPlayerLeft'
           AND user_id = ?
           AND created_at >= ?
           AND location != ''
           AND location != 'traveling'
         ORDER BY id DESC
         LIMIT ?`
        )
        .all(activeUserId, from, limit) as Record<string, unknown>[];

      const sessions = instanceSessions(db, rows, 'active');

      return {
        ok: true,
        from,
        limit,
        total: sessions.length,
        truncated: sessions.length >= limit,
        activeUserId,
        sessions,
      };
    })
  );
}
