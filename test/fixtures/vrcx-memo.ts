type MemoTarget = { avatarId: string } | { worldId: string } | { userId: string };

export function mockMemo<T extends MemoTarget>(target: T, memo: string) {
  return { ok: true as const, ...target, editedAt: '2026-01-01T00:00:00.000Z', memo };
}
