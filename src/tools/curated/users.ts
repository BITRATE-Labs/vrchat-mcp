import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { profileMemo } from './vrcx/options.js';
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
import { toolError, toolResult, withToolErrors } from '../../utils/toolResponses.js';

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

  const vrcxMemo = await profileMemo((options) => getVrcxUserMemo({ ...options, userId }));

  return toolResult({
    userId,
    user,
    groups: groupsPayload,
    vrcxMemo,
  });
}

type ProfileRequest =
  | { source: 'self'; options: CurrentUserProfileInput }
  | { source: 'lookup'; options: UserProfileInput };

const readProfile = withToolErrors(async (request: ProfileRequest) => {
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
});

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
    withToolErrors(async (args) => {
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
      return toolResult(payload);
    })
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
    withToolErrors(async (args) => {
      const input = ProfileUpdateInputSchema.parse(args);
      const payload = await updateProfile(input);
      const shapedUser = shapeReadData(payload.user, {
        fields: [...PROFILE_UPDATE_FIELDS],
      });
      return toolResult({
        userId: payload.userId,
        user: shapedUser,
      });
    })
  );
}
