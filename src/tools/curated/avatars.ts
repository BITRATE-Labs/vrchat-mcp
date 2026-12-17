import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { profileMemo } from './vrcx/options.js';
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
import {
  destructiveToolAnnotations,
  readOnlyToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolError, toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedAvatarTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.avatar.profile'),
    {
      description: 'Get an avatar profile by avatarId.',
      inputSchema: AvatarProfileInputSchema,
      outputSchema: AvatarProfileOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = AvatarProfileInputSchema.parse(args);
      const result = await getAvatarProfile(input.avatarId);
      const shaped = shapeReadData(result.avatar, input);

      const vrcxMemo = await profileMemo((options) =>
        getVrcxAvatarMemo({ ...options, avatarId: input.avatarId })
      );

      return toolResult({
        avatarId: input.avatarId,
        stale: result.stale,
        avatar: shaped,
        vrcxMemo,
      });
    })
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
        return toolResult(await updateAvatarMetadata(AvatarUpdateInputSchema.parse(args)));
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
