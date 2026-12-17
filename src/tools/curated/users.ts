import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getConfig } from '../../config/index.js';
import { shapeReadData } from '../../core/readTools.js';
import {
  CurrentUserProfileInputSchema,
  DEFAULT_SELF_FIELDS,
  PRESENCE_SELF_FIELDS,
  PROFILE_UPDATE_FIELDS,
  ProfileUpdateInputSchema,
  ProfileUpdateOutputSchema,
  SUMMARY_SELF_FIELDS,
  UserGroupsInputSchema,
  UserGroupsOutputSchema,
  UserProfileInputSchema,
  UserProfileOutputSchema,
  type CurrentUserProfileInput,
  type UserProfileInput,
  type SelfProfileView,
  type UserGroupsOutput,
} from '../../models/users.js';
import {
  listUserGroups,
  resolveUserId,
  resolveUserProfile,
  updateProfile,
} from '../../services/users/index.js';
import { getVrcxUserMemo } from '../../services/vrcx/index.js';
import { readOnlyToolAnnotations, writeToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { textContent, toolError } from '../../utils/toolResponses.js';

function getSelfFields(args: { view?: SelfProfileView; fields?: string[] } | undefined): string[] {
  if (args?.fields?.length) {
    return args.fields;
  }

  const view = args?.view ?? 'profile';
  if (view === 'presence') {
    return [...PRESENCE_SELF_FIELDS];
  }
  if (view === 'summary') {
    return [...SUMMARY_SELF_FIELDS];
  }
  return [...DEFAULT_SELF_FIELDS];
}

async function profileResponse(userId: string, user: unknown, args?: CurrentUserProfileInput) {
  let groupsPayload: UserGroupsOutput | undefined;
  if (args?.includeGroups) {
    const pageSize = typeof args.groupPageSize === 'number' ? Math.floor(args.groupPageSize) : 100;
    const maxPages = typeof args.groupMaxPages === 'number' ? Math.floor(args.groupMaxPages) : 100;
    const offset = typeof args.groupOffset === 'number' ? Math.floor(args.groupOffset) : 0;
    groupsPayload = await listUserGroups({
      userId,
      pageSize,
      maxPages,
      offset,
    });
  }

  let vrcxMemo: { editedAt: string | null; memo: string | null } | undefined;
  try {
    const config = getConfig();
    const memoResult = await getVrcxUserMemo({
      enabled: config.vrcx.enabled,
      databasePath: config.vrcx.databasePath,
      worldDbPath: config.vrcx.worldDbPath,
      userId,
    });
    if (memoResult.ok && (memoResult.memo || memoResult.editedAt)) {
      vrcxMemo = { editedAt: memoResult.editedAt, memo: memoResult.memo };
    }
  } catch {
    // ignore VRCX errors; user profile should still work
  }

  const payload = {
    userId,
    user,
    groups: groupsPayload,
    vrcxMemo,
  };
  return {
    content: textContent(JSON.stringify(payload, null, 2)),
    structuredContent: payload as Record<string, unknown>,
  };
}

type ProfileRequest =
  | { source: 'self'; options: CurrentUserProfileInput }
  | { source: 'lookup'; options: UserProfileInput };

async function readProfile(request: ProfileRequest) {
  try {
    const resolved = await resolveUserProfile(
      request.source === 'self' ? undefined : request.options
    );
    if (!resolved.ok) return toolError(resolved.reason);
    const fields =
      request.source === 'self' ? getSelfFields(request.options) : request.options?.fields;
    const user = shapeReadData(resolved.user, {
      fields,
      compact: request.options?.compact,
      maxArrayLength: request.options?.maxArrayLength,
    });
    return await profileResponse(resolved.userId, user, request.options);
  } catch (err) {
    return toolError(err instanceof Error ? err.message : 'Unknown error');
  }
}

export function registerCuratedUserTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.me'),
    {
      description: 'Read your presence or profile. Use fields to override the view.',
      inputSchema: CurrentUserProfileInputSchema,
      outputSchema: UserProfileOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    (options) => readProfile({ source: 'self', options })
  );

  server.registerTool(
    toolName('vrchat.user.profile'),
    {
      description: 'Get a user profile and optional groups.',
      inputSchema: UserProfileInputSchema,
      outputSchema: UserProfileOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    (options) => readProfile({ source: 'lookup', options })
  );

  server.registerTool(
    toolName('vrchat.user.groups'),
    {
      description: "List a user's groups (id + name only, cache-backed).",
      inputSchema: UserGroupsInputSchema,
      outputSchema: UserGroupsOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    async (args) => {
      try {
        const resolved = await resolveUserId(args);
        if (!resolved.ok) {
          return toolError(resolved.reason);
        }

        const pageSize = typeof args?.pageSize === 'number' ? Math.floor(args.pageSize) : 100;
        const maxPages = typeof args?.maxPages === 'number' ? Math.floor(args.maxPages) : 100;
        const offset = typeof args?.offset === 'number' ? Math.floor(args.offset) : 0;

        const payload = await listUserGroups({
          userId: resolved.userId,
          pageSize,
          maxPages,
          offset,
        });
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
    toolName('vrchat.profile.update'),
    {
      description:
        'Update your bio, links and icon or change pronouns, booping and content filters. Combining these sends two requests.',
      inputSchema: ProfileUpdateInputSchema,
      outputSchema: ProfileUpdateOutputSchema,
      annotations: writeToolAnnotations,
    },
    async (args) => {
      try {
        const input = ProfileUpdateInputSchema.parse(args);
        const payload = await updateProfile(input);
        const shapedUser = shapeReadData(payload.user, {
          fields: [...PROFILE_UPDATE_FIELDS],
        });
        const response = {
          userId: payload.userId,
          user: shapedUser,
        };
        return {
          content: textContent(JSON.stringify(response, null, 2)),
          structuredContent: response as Record<string, unknown>,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return toolError(message);
      }
    }
  );
}
