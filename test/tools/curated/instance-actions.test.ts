import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { callOperation } from '../../../src/core/client.js';
import { InstanceCreateOutputSchema } from '../../../src/models/instances.js';
import { checkGroupAllowed } from '../../../src/services/groups/allowlist.js';
import { registerCuratedInstanceTools } from '../../../src/tools/curated/instances.js';
import { FakeServer } from '../../helpers/fake-server.js';

vi.mock('../../../src/core/client.js', () => ({ callOperation: vi.fn() }));
vi.mock('../../../src/services/groups/allowlist.js', () => ({ checkGroupAllowed: vi.fn() }));
vi.mock('../../../src/services/cache.js', () => ({
  cacheConfig: {},
  cacheManager: { invalidateByTag: vi.fn() },
}));

const server = new FakeServer();
registerCuratedInstanceTools(server as unknown as McpServer);
function tool(name: string) {
  const entry = server.tools.find((item) => item.name === `vrchat_${name}`);
  if (!entry) throw new Error(`Missing tool ${name}`);
  return entry;
}

function reply(data: unknown) {
  vi.mocked(callOperation).mockResolvedValueOnce({ url: 'https://example.invalid', data });
}

beforeEach(() => {
  vi.mocked(callOperation).mockReset();
  vi.mocked(checkGroupAllowed).mockReset().mockReturnValue({ ok: true });
});

describe('instance reads', () => {
  it('lists usable category and vibe IDs without deleted options or extra fields', async () => {
    reply({
      categories: [
        { id: 'icat_1', name: 'Hangout', iconUrl: 'ignored', deleted: false },
        { id: 'icat_2', name: 'Removed', deleted: true },
      ],
      vibes: [
        { id: 'ivib_1', title: 'Adventure', deleted: false },
        { id: 'ivib_2', title: 'Retired', deleted: true },
      ],
    });
    const options = tool('instance_options');
    expect(options.config.annotations).toMatchObject({ readOnlyHint: true });
    const result = await options.handler({});
    expect(callOperation).toHaveBeenCalledWith({ operationId: 'getInstanceOptions', params: {} });
    expect(result).toMatchObject({
      structuredContent: {
        categories: [{ id: 'icat_1', name: 'Hangout' }],
        vibes: [{ id: 'ivib_1', title: 'Adventure' }],
      },
    });
    expect(JSON.stringify(result)).not.toContain('deleted');
  });

  it('maps filters to repeated query parameters and returns only compact, chainable results', async () => {
    reply({
      instances: [
        {
          worldId: 'wrld_1',
          world: { name: 'The Great Pug', tags: ['ignored'] },
          instanceId: '123',
          location: 'wrld_1:123',
          n_users: 0,
          capacity: 20,
          ownerName: 'Hosts',
          ownerId: 'grp_1',
          categoryId: null,
          dominantLanguage: null,
          friendOccupants: [{ displayName: 'sensitive' }],
          userIcons: ['sensitive'],
        },
      ],
    });
    const discover = tool('instances_discover');
    expect(discover.config.annotations).toMatchObject({ readOnlyHint: true });
    const filters = {
      region: 'eu',
      mode: 'active',
      platform: 'android',
      groupHosted: true,
      minOccupants: 0,
      maxOccupants: 15,
      minSpotsLeft: 2,
      capacityLimit: 'recommended',
      anyWorldTag: ['music'],
      notWorldTag: ['game'],
      worldPool: 'trending',
    };
    const result = await discover.handler({
      ...filters,
      limit: 6,
      worldIds: ['wrld_1', 'wrld_2'],
      groupIds: ['grp_1'],
      categoryId: 'icat_1',
      vibeIds: ['ivib_1', 'ivib_2'],
    });
    expect(callOperation).toHaveBeenCalledExactlyOnceWith({
      operationId: 'discoverInstances',
      params: {
        ...filters,
        n: 6,
        worldId: ['wrld_1', 'wrld_2'],
        groupId: ['grp_1'],
        category: 'icat_1',
        vibe: ['ivib_1', 'ivib_2'],
      },
    });
    expect(result).toMatchObject({
      structuredContent: {
        instances: [
          {
            worldId: 'wrld_1',
            worldName: 'The Great Pug',
            instanceId: '123',
            location: 'wrld_1:123',
            launchUrl: 'https://vrchat.com/home/launch?worldId=wrld_1&instanceId=123',
            userCount: 0,
            capacity: 20,
            ownerName: 'Hosts',
            ownerId: 'grp_1',
            categoryId: null,
            dominantLanguage: null,
          },
        ],
      },
    });
    expect(JSON.stringify(result)).not.toMatch(/sensitive|ignored|n_users/);
  });

  it.each([
    ['instance_options', { extra: true }],
    ['instances_discover', { limit: 51 }],
    ['instances_discover', { offset: 20 }],
    ['instances_discover', { boost: ['friends'] }],
    ['instances_discover', { minOccupants: 5, maxOccupants: 2 }],
    ['instances_discover', { worldIds: [] }],
    ['instance_create', { worldId: 'wrld_1', type: 'public', region: 'unknown' }],
    [
      'instance_create',
      { worldId: 'wrld_1', type: 'public', region: 'eu', vibeIds: ['a', 'b', 'c', 'd'] },
    ],
  ] as const)('rejects invalid %s arguments before making a request (%j)', async (name, args) => {
    expect(await tool(name).handler(args)).toMatchObject({ isError: true });
    expect(callOperation).not.toHaveBeenCalled();
  });
});

it('returns a valid, non-error tool response for a successful write with malformed fields', async () => {
  reply({ id: 123, location: 'wrld_1:123', users: ['sensitive'] });
  const result = await tool('instance_create').handler({
    worldId: 'wrld_1',
    region: 'jp',
    type: 'private',
    languages: ['ja'],
    categoryId: 'icat_1',
    vibeIds: ['ivib_1'],
    minimumAvatarPerformance: 'Good',
  });
  expect(result).not.toHaveProperty('isError', true);
  const payload = InstanceCreateOutputSchema.parse(
    (result as { structuredContent: unknown }).structuredContent
  );
  expect(payload.status).toBe('accepted');
  expect(payload.instance).toEqual({ location: 'wrld_1:123' });
  expect(payload.warning).toContain('Do not retry automatically');
  expect(JSON.stringify(result)).not.toContain('sensitive');
  expect(callOperation).toHaveBeenCalledTimes(1);
});

describe('group instance announcements', () => {
  const announce = tool('instance_announce');
  const target = { worldId: 'wrld_1', instanceId: '123' };
  const body = { title: 'Notice', message: 'Doors open', imageId: 'file_1', imageVersion: 2 };
  const input = { ...target, groupId: 'grp_1', ...body };
  const instance = { ...target, type: 'group', ownerId: 'grp_1', displayName: 'Room' };

  it('previews by default and sends only the requested content after a fresh ownership check', async () => {
    expect(announce.config.annotations).toMatchObject({ readOnlyHint: false });
    reply(instance);
    const preview = await announce.handler(input);
    expect(preview).toMatchObject({
      structuredContent: {
        ...body,
        groupId: 'grp_1',
        location: 'wrld_1:123',
        instanceName: 'Room',
        status: 'preview',
      },
    });
    expect(callOperation).toHaveBeenCalledExactlyOnceWith({
      operationId: 'getInstance',
      params: target,
    });
    reply(instance);
    reply(null);
    expect(await announce.handler({ ...input, send: true })).toMatchObject({
      structuredContent: { status: 'sent', location: 'wrld_1:123' },
    });
    expect(callOperation).toHaveBeenNthCalledWith(2, {
      operationId: 'getInstance',
      params: target,
    });
    expect(callOperation).toHaveBeenNthCalledWith(3, {
      operationId: 'createInstanceAnnouncement',
      params: target,
      body,
    });
    expect(checkGroupAllowed).toHaveBeenCalledTimes(2);
  });

  it('refuses blocked groups before looking up an instance', async () => {
    vi.mocked(checkGroupAllowed).mockReturnValue({ ok: false, reason: 'blocked' });
    expect(await announce.handler({ ...input, send: true })).toMatchObject({ isError: true });
    expect(callOperation).not.toHaveBeenCalled();
  });

  it.each([
    null,
    { ...instance, type: 'public' },
    { ...instance, ownerId: 'grp_other' },
    { ...instance, instanceId: '456' },
    { ...instance, worldId: 'wrld_other' },
  ])('stops when current ownership or identity cannot be verified (%j)', async (record) => {
    reply(record);
    expect(await announce.handler({ ...input, send: true })).toMatchObject({ isError: true });
    expect(callOperation).toHaveBeenCalledExactlyOnceWith({
      operationId: 'getInstance',
      params: target,
    });
  });

  it.each([
    { title: ' ' },
    { message: '' },
    { instanceId: 'wrld_1:123' },
    { groupId: '' },
    { imageId: undefined },
    { send: 'yes' },
    { extraField: true },
  ])('rejects invalid announcement arguments (%j)', async (invalid) => {
    expect(await announce.handler({ ...input, send: true, ...invalid })).toMatchObject({
      isError: true,
    });
    expect(callOperation).not.toHaveBeenCalled();
  });

  it('surfaces a provider rejection without retrying the post', async () => {
    reply(instance);
    vi.mocked(callOperation).mockRejectedValueOnce(new Error('VRChat API returned 403'));
    const result = await announce.handler({ ...input, send: true });
    expect(result).toMatchObject({ isError: true, content: [{ text: 'VRChat API returned 403' }] });
    expect(callOperation).toHaveBeenCalledTimes(2);
  });
});
