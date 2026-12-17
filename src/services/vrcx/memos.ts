import { withVrcxDb } from './db.js';
import {
  asString,
  resolveDbOrError,
  safeIso,
  type VrcxOptions,
  type VrcxServiceError,
} from './shared.js';

function readMemo<T extends object>(
  input: VrcxOptions,
  query: string,
  id: string,
  identity: T
): Promise<({ ok: true; editedAt: string | null; memo: string | null } & T) | VrcxServiceError> {
  const resolved = resolveDbOrError(input);
  if (!resolved.ok) return Promise.resolve(resolved);
  return Promise.resolve(
    withVrcxDb(resolved.dbPath, (db) => {
      const row = db.prepare(query).get(id) as { editedAt?: unknown; memo?: unknown } | undefined;
      return {
        ok: true as const,
        ...identity,
        editedAt: safeIso(row?.editedAt),
        memo: asString(row?.memo),
      };
    })
  );
}

export function getVrcxUserMemo(input: VrcxOptions & { userId: string }) {
  return readMemo(
    input,
    'SELECT edited_at as editedAt, memo as memo FROM memos WHERE user_id = ?',
    input.userId,
    { userId: input.userId }
  );
}

export function getVrcxWorldMemo(input: VrcxOptions & { worldId: string }) {
  return readMemo(
    input,
    'SELECT edited_at as editedAt, memo as memo FROM world_memos WHERE world_id = ?',
    input.worldId,
    { worldId: input.worldId }
  );
}

export function getVrcxAvatarMemo(input: VrcxOptions & { avatarId: string }) {
  return readMemo(
    input,
    'SELECT edited_at as editedAt, memo as memo FROM avatar_memos WHERE avatar_id = ?',
    input.avatarId,
    { avatarId: input.avatarId }
  );
}
