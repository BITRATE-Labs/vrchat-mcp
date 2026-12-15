import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  BoopOutputSchema,
  BoopSchema,
  FriendRequestOutputSchema,
  FriendRequestSchema,
  GroupInviteOutputSchema,
  GroupInviteSchema,
  InviteSelfOutputSchema,
  InviteSelfSchema,
  InviteUserToMeOutputSchema,
  InviteUserToMeSchema,
  InviteUserOutputSchema,
  InviteUserSchema,
  UnifiedInviteOutputSchema,
  UnifiedInviteSchema,
} from '../../models/invites.js';
import {
  inviteUsers,
  inviteUsersToGroup,
  inviteUserToCurrentInstance,
  prepareInviteUser,
  resolveInviteLocation,
  sendBoops,
  sendFriendRequests,
  sendSelfInvite,
  sendUserInvite,
} from '../../services/invites/index.js';
import { writeToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { textContent, toolError } from '../../utils/toolResponses.js';

export function registerCuratedInviteTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.invite'),
    {
      description:
        'Invite yourself or others by ID or exact display name. Use here=true, a full location, or worldId with instanceId.',
      inputSchema: UnifiedInviteSchema,
      outputSchema: UnifiedInviteOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = UnifiedInviteSchema.parse(args);
        const payload = await inviteUsers(input);
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload as unknown as Record<string, unknown>,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );

  server.registerTool(
    toolName('vrchat.group.invite'),
    {
      description:
        'Invite users by ID or exact name to a group by ID or short code. confirmOverrideBlock=true overrides an existing block.',
      inputSchema: GroupInviteSchema,
      outputSchema: GroupInviteOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = GroupInviteSchema.parse(args);
        const payload = await inviteUsersToGroup(input);
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload as unknown as Record<string, unknown>,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );

  server.registerTool(
    toolName('vrchat.friend.request'),
    {
      description:
        'Request friendship by ID or exact display name.',
      inputSchema: FriendRequestSchema,
      outputSchema: FriendRequestOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = FriendRequestSchema.parse(args);
        const payload = await sendFriendRequests(input);
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload as unknown as Record<string, unknown>,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );

  server.registerTool(
    toolName('vrchat.boop'),
    {
      description: 'Boop users by ID or exact display name.',
      inputSchema: BoopSchema,
      outputSchema: BoopOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = BoopSchema.parse(args);
        const payload = await sendBoops(input);
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload as unknown as Record<string, unknown>,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );

  server.registerTool(
    toolName('vrchat.invite.self'),
    {
      description: 'Invite yourself to an instance (low-risk write).',
      inputSchema: InviteSelfSchema,
      outputSchema: InviteSelfOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = InviteSelfSchema.parse(args);
        const location = resolveInviteLocation(input);
        const notification = await sendSelfInvite(location);
        const payload = {
          status: 'sent',
          notification,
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
    toolName('vrchat.invite.user'),
    {
      description: 'Invite a user to an instance.',
      inputSchema: InviteUserSchema,
      outputSchema: InviteUserOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = InviteUserSchema.parse(args);
        const prepared = prepareInviteUser(input);
        if (!prepared.ok) {
          return toolError(prepared.reason);
        }

        const notification = await sendUserInvite(prepared.userId, prepared.request);
        const payload = {
          status: 'sent',
          notification,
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
    toolName('vrchat.invite.user_to_me'),
    {
      description:
        'Invite a userId to your current instance. Resolve names with vrchat_friends_search.',
      inputSchema: InviteUserToMeSchema,
      outputSchema: InviteUserToMeOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = InviteUserToMeSchema.parse(args);
        const payload = await inviteUserToCurrentInstance(input);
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
