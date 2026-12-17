import { checkGroupAllowed, resolveGroupId } from '../../services/groups/index.js';
import { toolError } from '../../utils/toolResponses.js';

export async function resolveToolGroup(
  input: { groupId?: string; shortCode?: string } | undefined,
  access: 'read' | 'write'
) {
  const resolved = await resolveGroupId({ groupId: input?.groupId, shortCode: input?.shortCode });
  if (!resolved.ok) {
    const error = toolError(resolved.reason, {
      status: resolved.status,
      message: resolved.reason,
      nextSteps: resolved.nextSteps,
    });
    return { ok: false, error } as const;
  }

  // Check the resolved ID so a short code cannot bypass groups.allowlist.
  if (access === 'write') {
    const allowed = checkGroupAllowed(resolved.groupId);
    if (!allowed.ok) return { ok: false, error: toolError(allowed.reason) } as const;
  }
  return resolved;
}
