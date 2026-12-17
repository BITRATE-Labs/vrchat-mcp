import type { z } from 'zod';
import type { schemas } from '../../generated/vrchat-schemas.js';
import {
  type ProfileUpdateInput,
  type ProfileUpdateOutput,
  type UserGroupsOutput,
} from '../../models/users.js';
import {
  callReadOperationParsed,
  callWriteOperationParsed,
  type ReadOperationData,
} from '../api/client.js';
import { fetchUserGroupsWithMeta, type UserGroupSummary } from './groups.js';

export type UserResolution = { ok: true; userId: string } | { ok: false; reason: string };

export type UserProfileResolution =
  { ok: true; user: UserProfileRecord; userId: string } | { ok: false; reason: string };

type UserProfileRecord =
  NonNullable<ReadOperationData<'getUser'>> | NonNullable<ReadOperationData<'getCurrentUser'>>;
type CurrentUserRecord = NonNullable<ReadOperationData<'getCurrentUser'>>;
type UpdateUserRequest = z.infer<typeof schemas.UpdateUserRequest>;

function buildGroupsPayload(
  userId: string,
  groups: UserGroupSummary[],
  meta: {
    total: number;
    truncated: boolean;
    stale: boolean;
    page: {
      pages: number;
      items: number;
      pageSize: number;
      offsetStart: number;
      truncated: boolean;
    };
  },
  pageSize: number,
  maxPages: number
): UserGroupsOutput {
  return {
    userId,
    pageSize,
    maxPages,
    totalGroups: meta.total,
    truncated: meta.truncated,
    stale: meta.stale,
    page: meta.page,
    groups,
  };
}

export async function resolveUserId(
  args: { userId?: string; username?: string } | undefined
): Promise<UserResolution> {
  if (args?.userId) {
    return { ok: true, userId: String(args.userId) };
  }

  if (args?.username) {
    const result = await callReadOperationParsed('getUserByName', {
      username: args.username,
    });
    const user = result.data;
    const userId = user && typeof user.id === 'string' ? String(user.id) : '';
    if (!userId) {
      return { ok: false, reason: 'Unable to resolve userId from username.' };
    }
    return { ok: true, userId };
  }

  const result = await callReadOperationParsed('getCurrentUser', {});
  const user = result.data;
  const userId = user && typeof user.id === 'string' ? String(user.id) : '';
  if (!userId) {
    return { ok: false, reason: 'Unable to resolve current user id.' };
  }
  return { ok: true, userId };
}

async function profileByUsername(username: string): Promise<UserProfileResolution> {
  const result = await callReadOperationParsed('getUserByName', {
    username,
  });
  const user = result.data;
  if (!user) {
    return { ok: false, reason: 'User not found for username.' };
  }
  const userId = user && typeof user.id === 'string' ? String(user.id) : '';
  if (!userId) {
    return { ok: false, reason: 'Unable to resolve userId from username.' };
  }
  return { ok: true, user, userId };
}

export async function resolveUserProfile(
  args: { userId?: string; username?: string } | undefined
): Promise<UserProfileResolution> {
  if (args?.userId) {
    const result = await callReadOperationParsed('getUser', { userId: args.userId });
    const user = result.data;
    if (!user) {
      return { ok: false, reason: 'User not found.' };
    }
    const userId = user && typeof user.id === 'string' ? String(user.id) : String(args.userId);
    return { ok: true, user, userId };
  }

  if (args?.username) return profileByUsername(args.username);

  const result = await callReadOperationParsed('getCurrentUser', {});
  const user = result.data;
  if (!user) {
    return { ok: false, reason: 'Unable to resolve current user profile.' };
  }
  const userId = user && typeof user.id === 'string' ? String(user.id) : '';
  if (!userId) {
    return { ok: false, reason: 'Unable to resolve current user id.' };
  }
  return { ok: true, user, userId };
}

export async function listUserGroups(input: {
  userId: string;
  pageSize: number;
  maxPages: number;
  offset: number;
}): Promise<UserGroupsOutput> {
  const { groups, meta } = await fetchUserGroupsWithMeta({
    userId: input.userId,
    pageSize: input.pageSize,
    maxPages: input.maxPages,
    offset: input.offset,
  });

  return buildGroupsPayload(input.userId, groups, meta, input.pageSize, input.maxPages);
}

function accountChanges(input: ProfileUpdateInput, current: CurrentUserRecord) {
  const body: UpdateUserRequest = {};
  if (typeof input.pronouns === 'string') body.pronouns = input.pronouns;
  if (typeof input.isBoopingEnabled === 'boolean') body.isBoopingEnabled = input.isBoopingEnabled;
  if (Array.isArray(input.contentFilters)) body.contentFilters = input.contentFilters;
  if (!Object.keys(body).length) return undefined;
  if (!current.status) throw new Error('Unable to resolve current status.');
  body.status = current.status;
  if (typeof current.statusDescription === 'string')
    body.statusDescription = current.statusDescription;
  return body;
}

function publicProfileChanges(input: ProfileUpdateInput) {
  const body: z.infer<typeof schemas.UpdateProfileRequest> = {};
  if (typeof input.bio === 'string') body.bio = input.bio;
  if (Array.isArray(input.bioLinks)) body.bioLinks = input.bioLinks;
  if (typeof input.userIcon === 'string') body.userIcon = input.userIcon;
  return Object.keys(body).length ? body : undefined;
}

async function updateAccountFields(
  userId: string,
  account: NonNullable<ReturnType<typeof accountChanges>>,
  profile: ReturnType<typeof publicProfileChanges>,
  result: Record<string, unknown>
): Promise<ProfileUpdateOutput> {
  try {
    const { data } = await callWriteOperationParsed('updateUser', { userId }, account);
    if (!data) throw new Error('No user returned. Check the account before retrying.');
    // The account endpoint may echo an old profile. Leave requested fields
    // unknown when the public endpoint did not confirm their new values.
    const user: Record<string, unknown> = { ...data };
    if (profile) {
      for (const key of Object.keys(profile)) delete user[key];
    }
    return { userId, user: { ...user, ...result, id: userId } };
  } catch (err) {
    if (!profile) throw err;
    throw new Error(
      'The public profile update succeeded. Account changes were not confirmed. Check both before retrying.',
      { cause: err }
    );
  }
}

export async function updateProfile(input: ProfileUpdateInput): Promise<ProfileUpdateOutput> {
  const { data: current } = await callReadOperationParsed('getCurrentUser', {});
  if (!current?.id) throw new Error('Unable to resolve current user id.');
  const userId = current.id;

  // Validate both halves before sending anything. The endpoints are not transactional.
  const profile = publicProfileChanges(input);
  const account = accountChanges(input, current);
  if (!profile && !account) throw new Error('Provide at least one profile field to update.');

  const result: Record<string, unknown> = {};
  if (profile) {
    const { data } = await callWriteOperationParsed('updateProfile', { userId }, profile);
    if (!data || !Object.keys(data).length) {
      throw new Error(
        'VRChat accepted the profile update but did not confirm the fields. Check your profile before retrying.'
      );
    }
    Object.assign(result, data);
  }
  if (account) return updateAccountFields(userId, account, profile, result);
  return { userId, user: { ...result, id: userId } };
}
