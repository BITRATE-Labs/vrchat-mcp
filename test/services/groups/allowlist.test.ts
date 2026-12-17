import { describe, it, expect, afterEach } from 'vitest';
import { groupAllowlistFixture } from '../../helpers/group-allowlist.js';
import { resetConfigCacheForTest } from '../../../src/config/index.js';

describe('group allowlist', () => {
  const { setGroupAllowlist } = groupAllowlistFixture();
  afterEach(resetConfigCacheForTest);

  it('allows all when unset', async () => {
    const mod = await import('../../../src/services/groups/allowlist.js');
    const result = mod.checkGroupAllowed('grp_any');
    expect(result.ok).toBe(true);
  });

  for (const [title, groupId, allowed] of [
    ['blocks when not in allowlist', 'grp_blocked', false],
    ['allows when in allowlist', 'grp_two', true],
  ] as const) {
    it(title, async () => {
      setGroupAllowlist(['grp_allowed', 'grp_two']);
      resetConfigCacheForTest();
      const mod = await import('../../../src/services/groups/allowlist.js');
      const result = mod.checkGroupAllowed(groupId);
      expect(result.ok).toBe(allowed);
    });
  }
});
