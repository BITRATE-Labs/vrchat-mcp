import { describe, it, expect } from 'vitest';
import { callOperation } from '../../src/core/client.js';
import { useSuiteSpec } from '../helpers/fixture-spec.js';

useSuiteSpec();

describe('callOperation', () => {
  it('builds URL for getConfig (dry run)', async () => {
    const res = await callOperation({ operationId: 'getConfig', options: { dryRun: true } });
    expect(res.dryRun).toBe(true);
    expect(res.url).toContain('/config');
  });
});
