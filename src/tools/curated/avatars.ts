import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getConfig } from '../../config/index.js';
import { shapeReadData } from '../../core/readTools.js';
import {
  AvatarProfileInputSchema,
  AvatarProfileOutputSchema,
  AvatarUpdateInputSchema,
  AvatarUpdateOutputSchema,
} from '../../models/avatars.js';
import {
  AvatarLookupError,
  getAvatarProfile,
  updateAvatarMetadata,
} from '../../services/avatars/index.js';
import { getVrcxAvatarMemo } from '../../services/vrcx/index.js';
import { destructiveToolAnnotations, readOnlyToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { textContent, toolError } from '../../utils/toolResponses.js';

export function registerCuratedAvatarTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.avatar.profile'),
    {
      description: 'Get an avatar profile by avatarId.',
      inputSchema: AvatarProfileInputSchema,
      outputSchema: AvatarProfileOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    async (args) => {
      try {
        const input = AvatarProfileInputSchema.parse(args);
        const result = await getAvatarProfile(input.avatarId);
        const shaped = shapeReadData(result.avatar, {
          fields: input.fields,
          compact: input.compact,
          maxArrayLength: input.maxArrayLength,
        });

        let vrcxMemo: { editedAt: string | null; memo: string | null } | undefined;
        try {
          const config = getConfig();
          const memoResult = await getVrcxAvatarMemo({
            enabled: config.vrcx.enabled,
            databasePath: config.vrcx.databasePath,
            worldDbPath: config.vrcx.worldDbPath,
            avatarId: input.avatarId,
          });
          if (memoResult.ok && (memoResult.memo || memoResult.editedAt)) {
            vrcxMemo = { editedAt: memoResult.editedAt, memo: memoResult.memo };
          }
        } catch {
          // ignore VRCX errors; avatar profile should still work
        }

        const payload = {
          avatarId: input.avatarId,
          stale: result.stale,
          avatar: shaped,
          vrcxMemo,
        };

        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload as Record<string, unknown>,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );

  server.registerTool(
    toolName('vrchat.avatar.update'),
    {
      description: [
        'Edit your own avatar metadata. Asset files stay untouched. Preview with dryRun.',
        'Confirm releaseStatus changes. Public can expose private or restricted work, and private breaks access for current wearers.',
        'Content tags merge. clearContentTags removes every content_* tag, including unknown ones.',
      ].join(' '),
      inputSchema: AvatarUpdateInputSchema,
      outputSchema: AvatarUpdateOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    async (args) => {
      try {
        const input = AvatarUpdateInputSchema.parse(args);
        const payload = await updateAvatarMetadata(input);
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload as unknown as Record<string, unknown>,
        };
      } catch (err) {
        if (err instanceof AvatarLookupError) {
          // Structured so a client can follow the recovery path without parsing prose.
          return toolError(err.message, {
            status: err.status,
            message: err.message,
            nextSteps: err.nextSteps,
          });
        }
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );
}
