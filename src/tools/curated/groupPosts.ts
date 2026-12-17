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
  createGroupPost,
  deleteGroupPost,
  listGroupPosts,
  updateGroupPost,
} from '../../services/groups/index.js';
import {
  destructiveToolAnnotations,
  readOnlyToolAnnotations,
  writeToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { resolveToolGroup } from './groupAccess.js';
import { toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedGroupPostTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.group.posts.recent'),
    {
      description: 'List recent posts for a group.',
      inputSchema: GroupPostsRecentInputSchema,
      outputSchema: GroupPostsRecentOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const result = await listGroupPosts(resolved.groupId, args ?? {});
      return toolResult({
        groupId: resolved.groupId,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        totalPosts: result.posts.length,
        truncated: result.truncated,
        stale: result.stale,
        page: result.page,
        posts: result.posts,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.post.create'),
    {
      description: 'Post to a group. Set sendNotification to alert members.',
      inputSchema: GroupPostCreateInputSchema,
      outputSchema: GroupPostWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = GroupPostCreateInputSchema.parse(args);
      const resolved = await resolveToolGroup(input, 'write');
      if (!resolved.ok) return resolved.error;
      const post = await createGroupPost(resolved.groupId, input);
      return toolResult({
        status: 'created' as const,
        groupId: resolved.groupId,
        postId: post?.id,
        post: post ?? null,
      });
    })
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
    withToolErrors(async (args) => {
      const input = GroupPostUpdateInputSchema.parse(args);
      const resolved = await resolveToolGroup(input, 'write');
      if (!resolved.ok) return resolved.error;
      const result = await updateGroupPost(resolved.groupId, input);
      return toolResult({
        status: 'updated' as const,
        groupId: resolved.groupId,
        postId: input.postId,
        mergedFromExisting: result.mergedFromExisting,
        post: result.post,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.post.delete'),
    {
      description: 'Delete a group post. Sent notices remain.',
      inputSchema: GroupPostDeleteInputSchema,
      outputSchema: GroupPostWriteOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = GroupPostDeleteInputSchema.parse(args);
      const resolved = await resolveToolGroup(input, 'write');
      if (!resolved.ok) return resolved.error;
      await deleteGroupPost(resolved.groupId, input);
      return toolResult({
        status: 'deleted' as const,
        groupId: resolved.groupId,
        postId: input.postId,
      });
    })
  );
}
