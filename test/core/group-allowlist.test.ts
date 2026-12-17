import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { groupAllowlistFixture } from '../helpers/group-allowlist.js';

describe('group allowlist guard', () => {
  const { setGroupAllowlist } = groupAllowlistFixture();

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.resetModules();
  });

  async function groupWrite(operationId: 'createGroupThing' | 'createInstance') {
    vi.stubEnv('VRCHAT_MCP_ALLOW_WRITES', 'true');
    setGroupAllowlist(['grp_allowed']);
    vi.doMock('../../src/core/spec.js', () => ({
      getSpecIndex: () => {
        const operation =
          operationId === 'createGroupThing'
            ? {
                method: 'POST',
                path: '/groups/{groupId}/things',
                parameters: [{ name: 'groupId', in: 'path', required: true }],
                hasRequestBody: true,
              }
            : {
                operationId: 'createInstance',
                method: 'POST',
                path: '/instances',
                parameters: [],
                hasRequestBody: true,
              };
        return { operations: new Map([[operationId, operation]]) };
      },
    }));
    const { callOperation } = await import('../../src/core/client.js');
    return callOperation;
  }

  async function createGroupThing(groupId: string) {
    const callOperation = await groupWrite('createGroupThing');
    return callOperation({
      operationId: 'createGroupThing',
      params: { groupId },
      body: { name: 'test' },
      options: { dryRun: true },
    });
  }

  async function createInstance(ownerId: string) {
    const callOperation = await groupWrite('createInstance');
    return callOperation({
      operationId: 'createInstance',
      body: { type: 'group', ownerId, worldId: 'wrld_test', region: 'us' },
      options: { dryRun: true },
    });
  }

  it('blocks non-GET group operations when group not allowlisted', async () => {
    await expect(createGroupThing('grp_blocked')).rejects.toThrow(/not in groups\.allowlist/);
  });

  it('allows non-GET group operations when group allowlisted', async () => {
    const result = await createGroupThing('grp_allowed');
    expect(result.dryRun).toBe(true);
  });

  it('blocks raw group instance creation when ownerId is not allowlisted', async () => {
    await expect(createInstance('grp_blocked')).rejects.toThrow(/not in groups\.allowlist/);
  });

  it('allows raw group instance creation when ownerId is allowlisted', async () => {
    const result = await createInstance('grp_allowed');
    expect(result.dryRun).toBe(true);
  });
});
