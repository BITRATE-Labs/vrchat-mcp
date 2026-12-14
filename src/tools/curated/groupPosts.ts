import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  GroupPostCreateInputSchema,
  GroupPostDeleteInputSchema,
  GroupPostsRecentInputSchema,
  GroupPostsRecentOutputSchema,
  GroupPostUpdateInputSchema,
  GroupPostWriteOutputSchema,
} from '../../models/groups.js';
import {
  checkGroupAllowed,
  createGroupPost,
  deleteGroupPost,
  listGroupPosts,
  resolveGroupId,
  updateGroupPost,
} from '../../services/groups/index.js';
import {
  destructiveToolAnnotations,
  readOnlyToolAnnotations,
  writeToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { textContent, toolError } from '../../utils/toolResponses.js';

export function registerCuratedGroupPostTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.group.posts.recent'),
    {
      description: 'List recent posts for a group.',
      inputSchema: GroupPostsRecentInputSchema,
      outputSchema: GroupPostsRecentOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    async (args) => {
      try {
        const resolved = await resolveGroupId({
          groupId: args?.groupId,
          shortCode: args?.shortCode,
        });
        if (!resolved.ok) {
          return toolError(resolved.reason, {
            status: resolved.status,
            message: resolved.reason,
            nextSteps: resolved.nextSteps,
          });
        }

        const result = await listGroupPosts(resolved.groupId, args ?? {});
        const payload = {
          groupId: resolved.groupId,
          pageSize: result.pageSize,
          maxPages: result.maxPages,
          totalPosts: result.posts.length,
          truncated: result.truncated,
          stale: result.stale,
          page: result.page,
          posts: result.posts,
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
    toolName('vrchat.group.post.create'),
    {
      description:
        'Post to a group. Set sendNotification to alert members.',
      inputSchema: GroupPostCreateInputSchema,
      outputSchema: GroupPostWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = GroupPostCreateInputSchema.parse(args);
        const resolved = await resolveGroupId({
          groupId: input.groupId,
          shortCode: input.shortCode,
        });
        if (!resolved.ok) {
          return toolError(resolved.reason, {
            status: resolved.status,
            message: resolved.reason,
            nextSteps: resolved.nextSteps,
          });
        }
        // Guard the resolved ID, never the caller's input: a short code must not be a way
        // around groups.allowlist.
        const allowed = checkGroupAllowed(resolved.groupId);
        if (!allowed.ok) {
          return toolError(allowed.reason);
        }
        const post = await createGroupPost(resolved.groupId, input);
        const payload = {
          status: 'created' as const,
          groupId: resolved.groupId,
          postId: post?.id,
          post: post ?? null,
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
    toolName('vrchat.group.post.update'),
    {
      description:
        'Edit a group post. Only the newest 300 retain omitted fields. Older posts require title, text and visibility and may lose roles or images. Use roleIds=[] to clear roles and sendNotification=true to notify again.',
      inputSchema: GroupPostUpdateInputSchema,
      outputSchema: GroupPostWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = GroupPostUpdateInputSchema.parse(args);
        const resolved = await resolveGroupId({
          groupId: input.groupId,
          shortCode: input.shortCode,
        });
        if (!resolved.ok) {
          return toolError(resolved.reason, {
            status: resolved.status,
            message: resolved.reason,
            nextSteps: resolved.nextSteps,
          });
        }
        // Guard the resolved ID, never the caller's input: a short code must not be a way
        // around groups.allowlist.
        const allowed = checkGroupAllowed(resolved.groupId);
        if (!allowed.ok) {
          return toolError(allowed.reason);
        }
        const result = await updateGroupPost(resolved.groupId, input);
        const payload = {
          status: 'updated' as const,
          groupId: resolved.groupId,
          postId: input.postId,
          mergedFromExisting: result.mergedFromExisting,
          post: result.post,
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
    toolName('vrchat.group.post.delete'),
    {
      description: 'Delete a group post. Sent notices remain.',
      inputSchema: GroupPostDeleteInputSchema,
      outputSchema: GroupPostWriteOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    async (args) => {
      try {
        const input = GroupPostDeleteInputSchema.parse(args);
        const resolved = await resolveGroupId({
          groupId: input.groupId,
          shortCode: input.shortCode,
        });
        if (!resolved.ok) {
          return toolError(resolved.reason, {
            status: resolved.status,
            message: resolved.reason,
            nextSteps: resolved.nextSteps,
          });
        }
        // Guard the resolved ID, never the caller's input: a short code must not be a way
        // around groups.allowlist.
        const allowed = checkGroupAllowed(resolved.groupId);
        if (!allowed.ok) {
          return toolError(allowed.reason);
        }
        await deleteGroupPost(resolved.groupId, input);
        const payload = {
          status: 'deleted' as const,
          groupId: resolved.groupId,
          postId: input.postId,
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
}
