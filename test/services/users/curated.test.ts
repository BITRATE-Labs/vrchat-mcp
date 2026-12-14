import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('../../../src/core/client.js', () => ({
  callOperation: vi.fn(),
}));
vi.mock('../../../src/core/readTools.js', () => ({
  callReadOperation: vi.fn(),
}));
vi.mock('../../../src/services/users/groups.js', () => ({
  fetchUserGroupsWithMeta: vi.fn(),
}));

import { callOperation } from '../../../src/core/client.js';
import { callReadOperation } from '../../../src/core/readTools.js';
import { fetchUserGroupsWithMeta } from '../../../src/services/users/groups.js';
import { listUserGroups, resolveUserId, resolveUserProfile, updateProfile } from '../../../src/services/users/curated.js';

describe('users curated service', () => {
  beforeEach(() => {
    vi.mocked(callOperation).mockReset();
    vi.mocked(callReadOperation).mockReset();
    vi.mocked(fetchUserGroupsWithMeta).mockReset();
  });

  it('resolves user id from username', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { id: 'usr_1' } });
    const result = await resolveUserId({ username: 'nakk' });
    expect(callReadOperation).toHaveBeenCalledWith('getUserByName', { username: 'nakk' }, undefined);
    expect(result).toMatchObject({ ok: true, userId: 'usr_1' });
  });

  it('returns user id directly when provided', async () => {
    const result = await resolveUserId({ userId: 'usr_direct' });
    expect(result).toMatchObject({ ok: true, userId: 'usr_direct' });
    expect(callReadOperation).not.toHaveBeenCalled();
    expect(callOperation).not.toHaveBeenCalled();
  });

  it('returns error when username lookup lacks id', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { displayName: 'Mystery' } });
    const result = await resolveUserId({ username: 'mystery' });
    expect(result).toMatchObject({ ok: false, reason: 'Unable to resolve userId from username.' });
  });

  it('falls back to current user when no id or name', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { id: 'usr_self' } });
    const result = await resolveUserId(undefined);
    expect(callReadOperation).toHaveBeenCalledWith('getCurrentUser', {}, undefined);
    expect(result).toMatchObject({ ok: true, userId: 'usr_self' });
  });

  it('returns error when current user lookup lacks id', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { displayName: 'NoId' } });
    const result = await resolveUserId(undefined);
    expect(result).toMatchObject({ ok: false, reason: 'Unable to resolve current user id.' });
  });

  it('maps user group list into output', async () => {
    vi.mocked(fetchUserGroupsWithMeta).mockResolvedValueOnce({
      groups: [{ groupId: 'grp_1', name: 'Alpha', shortCode: 'ALP' }],
      meta: {
        total: 1,
        truncated: false,
        stale: false,
        page: { pages: 1, items: 1, pageSize: 100, offsetStart: 0, truncated: false },
      },
    });

    const result = await listUserGroups({
      userId: 'usr_1',
      pageSize: 100,
      maxPages: 1,
      offset: 0,
    });

    expect(fetchUserGroupsWithMeta).toHaveBeenCalledWith({
      userId: 'usr_1',
      pageSize: 100,
      maxPages: 1,
      offset: 0,
    });
    expect(result).toMatchObject({
      userId: 'usr_1',
      totalGroups: 1,
      groups: [{ groupId: 'grp_1', name: 'Alpha', shortCode: 'ALP' }],
    });
  });

  it('resolves user profile by username', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data: { id: 'usr_2', displayName: 'User Two' },
    });

    const result = await resolveUserProfile({ username: 'user2' });
    expect(callReadOperation).toHaveBeenCalledWith('getUserByName', { username: 'user2' }, undefined);
    expect(result).toMatchObject({
      ok: true,
      userId: 'usr_2',
      user: { id: 'usr_2', displayName: 'User Two' },
    });
  });

  it('returns error when username lookup lacks id', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { displayName: 'Mystery' } });
    const result = await resolveUserProfile({ username: 'mystery' });
    expect(result).toMatchObject({ ok: false });
  });

  it('resolves user profile by userId even if response lacks id', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { displayName: 'User' } });
    const result = await resolveUserProfile({ userId: 'usr_3' });
    expect(callReadOperation).toHaveBeenCalledWith('getUser', { userId: 'usr_3' }, undefined);
    expect(result).toMatchObject({ ok: true, userId: 'usr_3' });
  });

  it('returns error when current user profile lacks id', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { displayName: 'NoId' } });
    const result = await resolveUserProfile(undefined);
    expect(result).toMatchObject({ ok: false, reason: 'Unable to resolve current user id.' });
  });

  it('routes public profile fields to updateProfile without writing a status', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { id: 'usr_self' } });
    vi.mocked(callOperation).mockResolvedValueOnce({ data: { bio: 'Hello' } });
    const changes = { bio: 'Hello', bioLinks: [], userIcon: '' };
    const result = await updateProfile(changes);
    expect(callReadOperation).toHaveBeenCalledWith('getCurrentUser', {}, undefined);
    expect(callOperation).toHaveBeenCalledTimes(1);
    expect(callOperation).toHaveBeenCalledWith({
      operationId: 'updateProfile',
      params: { userId: 'usr_self' },
      body: changes,
    });
    expect(result).toMatchObject({ userId: 'usr_self', user: { id: 'usr_self', bio: 'Hello' } });
  });

  it('preserves status for account fields and does not overwrite the new bio with stale data', async () => {
    const current = { id: 'usr_self', status: 'ask me', statusDescription: 'busy' };
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: current });
    vi.mocked(callOperation)
      .mockResolvedValueOnce({ data: { bio: 'Hello' } })
      .mockResolvedValueOnce({ data: { ...current, bio: 'Old', pronouns: 'they' } });
    const result = await updateProfile({ bio: 'Hello', pronouns: 'they', isBoopingEnabled: false });
    expect(callOperation).toHaveBeenNthCalledWith(1, {
      operationId: 'updateProfile',
      params: { userId: current.id },
      body: { bio: 'Hello' },
    });
    expect(callOperation).toHaveBeenNthCalledWith(2, {
      operationId: 'updateUser',
      params: { userId: current.id },
      body: { pronouns: 'they', isBoopingEnabled: false, status: 'ask me', statusDescription: 'busy' },
    });
    expect(result.user).toMatchObject({ bio: 'Hello', pronouns: 'they', status: 'ask me' });
  });

  it('does not reintroduce old links when a mixed update returns a sparse profile', async () => {
    const current = { id: 'usr_self', status: 'ask me', bioLinks: ['https://example.org'] };
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: current });
    vi.mocked(callOperation)
      .mockResolvedValueOnce({ data: { bio: 'Updated' } })
      .mockResolvedValueOnce({ data: { ...current, pronouns: 'they' } });
    const result = await updateProfile({ bio: 'Updated', bioLinks: [], pronouns: 'they' });
    expect(result.user).toMatchObject({ bio: 'Updated', pronouns: 'they' });
    expect(result.user).not.toHaveProperty('bioLinks');
  });

  it('stops after an unrecognized public profile response and warns against retrying', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { id: 'usr_self', status: 'active' } });
    vi.mocked(callOperation).mockResolvedValueOnce({ data: { bio: ['unexpected'] } });
    await expect(updateProfile({ bio: 'Updated', pronouns: '' })).rejects.toThrow('before retrying');
    expect(callOperation).toHaveBeenCalledOnce();
  });

  it('checks the current status before either write in a mixed update', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { id: 'usr_self' } });
    await expect(updateProfile({ bio: 'Hello', pronouns: '' })).rejects.toThrow('current status');
    expect(callOperation).not.toHaveBeenCalled();
  });

  it('warns when only the public part of a mixed update is confirmed', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({ data: { id: 'usr_self', status: 'active' } });
    vi.mocked(callOperation)
      .mockResolvedValueOnce({ data: { bio: 'Hello' } })
      .mockRejectedValueOnce(new Error('timeout'));
    await expect(updateProfile({ bio: 'Hello', pronouns: '' })).rejects.toThrow(
      'public profile update succeeded',
    );
    expect(callOperation).toHaveBeenCalledTimes(2);
  });

  it('rejects profile update when no fields are provided', async () => {
    vi.mocked(callReadOperation).mockResolvedValueOnce({
      data: { id: 'usr_self', status: 'ask me', statusDescription: '' },
    });

    await expect(updateProfile({})).rejects.toThrow(
      'Provide at least one profile field to update.',
    );
  });
});
