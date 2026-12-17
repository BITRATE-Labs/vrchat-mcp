import { describe, it, expect } from 'vitest';
import { useTestSpec } from '../helpers/fixture-spec.js';
import { getOperationDetails } from '../../src/core/operationDetails.js';

describe('operation details', () => {
  useTestSpec();

  it('returns path params and resolved request body schema', async () => {
    const details = await getOperationDetails('updateUser');

    expect(details).toMatchObject({
      operationId: 'updateUser',
      method: 'PUT',
      path: '/users/{userId}',
      generatedToolStatus: 'curated_replacement',
      curatedToolName: 'vrchat_profile_update',
    });
    expect(details.generatedToolName).toBeUndefined();
    expect(details.parameters).toEqual([
      expect.objectContaining({
        name: 'userId',
        in: 'path',
        required: true,
        schema: { type: 'string' },
      }),
    ]);
    expect(details.requestBody?.required).toBe(true);
    expect(details.requestBody?.contentTypes).toEqual(['application/json']);
    expect(details.requestBody?.schemaRef).toBe('#/components/schemas/UpdateUserRequest');

    const schema = details.requestBody?.schema as
      { type?: unknown; properties?: Record<string, unknown> } | undefined;
    expect(schema?.type).toBe('object');
    expect(schema?.properties?.pronouns).toEqual({ type: 'string' });
    expect(schema?.properties?.bio).toBeUndefined();
    const profile = await getOperationDetails('updateProfile');
    expect(profile).toMatchObject({
      method: 'PUT',
      path: '/profile/{userId}',
      curatedToolName: 'vrchat_profile_update',
      requestBody: { schema: { properties: { bio: { type: 'string' } } } },
    });
  });

  it('throws for unknown operationIds', async () => {
    await expect(getOperationDetails('nope')).rejects.toThrow('Unknown operationId: nope');
  });

  it('reports generated availability and policy blocks', async () => {
    await expect(getOperationDetails('searchUsers')).resolves.toMatchObject({
      generatedToolStatus: 'available',
      generatedToolName: 'vrchat_read',
    });

    const blocked = await getOperationDetails('getGroupAnnouncements');
    expect(blocked.generatedToolStatus).toBe('blocked_by_policy');
    expect(blocked.blockedReason).toContain('deprecated and unsafe');
  });
});
