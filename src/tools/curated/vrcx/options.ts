import { getConfig } from '../../../config/index.js';

export function vrcxOptions() {
  const { enabled, databasePath, worldDbPath } = getConfig().vrcx;
  return { enabled, databasePath, worldDbPath };
}

interface Memo {
  editedAt: string | null;
  memo: string | null;
}

export async function profileMemo(
  lookup: (
    options: ReturnType<typeof vrcxOptions>
  ) => Promise<({ ok: true } & Memo) | { ok: false }>
): Promise<Memo | undefined> {
  try {
    const result = await lookup(vrcxOptions());
    if (result.ok && (result.memo || result.editedAt)) {
      return { editedAt: result.editedAt, memo: result.memo };
    }
  } catch {
    // Local VRCX data is optional for a remote profile.
  }
  return undefined;
}
