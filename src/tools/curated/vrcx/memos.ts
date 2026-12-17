import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { vrcxOptions } from './options.js';
import {
  VrcxAvatarMemoInputSchema,
  VrcxAvatarMemoOutputSchema,
  VrcxUserMemoInputSchema,
  VrcxUserMemoOutputSchema,
  VrcxWorldMemoInputSchema,
  VrcxWorldMemoOutputSchema,
} from '../../../models/vrcx.js';
import {
  getVrcxAvatarMemo,
  getVrcxUserMemo,
  getVrcxWorldMemo,
} from '../../../services/vrcx/index.js';
import { readOnlyToolAnnotations } from '../../../utils/toolAnnotations.js';
import { toolName } from '../../../utils/toolNames.js';
import { toolError, toolResult, withToolErrors } from '../../../utils/toolResponses.js';

export function registerVrcxMemoTools(server: McpServer): void {
  server.registerTool(
    toolName('vrcx.memos.user.get'),
    {
      description: 'Get a VRCX user memo by userId.',
      inputSchema: VrcxUserMemoInputSchema,
      outputSchema: VrcxUserMemoOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxUserMemoInputSchema.parse(args);
      const result = await getVrcxUserMemo({
        ...vrcxOptions(),
        userId: input.userId,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        userId: result.userId,
        editedAt: result.editedAt,
        memo: result.memo,
      });
    })
  );

  server.registerTool(
    toolName('vrcx.memos.world.get'),
    {
      description: 'Get a VRCX world memo by worldId.',
      inputSchema: VrcxWorldMemoInputSchema,
      outputSchema: VrcxWorldMemoOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxWorldMemoInputSchema.parse(args);
      const result = await getVrcxWorldMemo({
        ...vrcxOptions(),
        worldId: input.worldId,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        worldId: result.worldId,
        editedAt: result.editedAt,
        memo: result.memo,
      });
    })
  );

  server.registerTool(
    toolName('vrcx.memos.avatar.get'),
    {
      description: 'Get a VRCX avatar memo by avatarId.',
      inputSchema: VrcxAvatarMemoInputSchema,
      outputSchema: VrcxAvatarMemoOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxAvatarMemoInputSchema.parse(args);
      const result = await getVrcxAvatarMemo({
        ...vrcxOptions(),
        avatarId: input.avatarId,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        avatarId: result.avatarId,
        editedAt: result.editedAt,
        memo: result.memo,
      });
    })
  );
}
