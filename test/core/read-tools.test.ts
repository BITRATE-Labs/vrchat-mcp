import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import path from 'node:path';
import { callReadOperation, shapeReadData } from '../../src/core/readTools.js';
import { clearSpecCache } from '../../src/core/spec.js';

vi.mock('../../src/core/client.js', () => ({
  callOperation: vi.fn(),
}));

import { callOperation } from '../../src/core/client.js';

const fixtureSpecPath = path.join(process.cwd(), 'test', 'fixtures', 'spec.yaml');

describe('read tools', () => {
  beforeEach(() => {
    process.env.VRCHAT_MCP_SPEC_URL = fixtureSpecPath;
    clearSpecCache();
  });

  afterEach(() => {
    delete process.env.VRCHAT_MCP_SPEC_URL;
    clearSpecCache();
    vi.resetAllMocks();
  });

  it('shapeReadData selects fields', () => {
    const data = [{ id: '1', name: 'A' }, { id: '2', name: 'B', extra: true }];
    const shaped = shapeReadData(data, { fields: ['id'] });
    expect(shaped).toEqual([{ id: '1' }, { id: '2' }]);
  });

  it('shapeReadData compacts arrays', () => {
    const data = { items: [1, 2, 3], nested: { items: [4, 5, 6] } };
    const shaped = shapeReadData(data, { compact: true, maxArrayLength: 2 });
    expect(shaped).toEqual({ items: [1, 2], nested: { items: [4, 5] } });
  });

  it('paginates offset+n endpoints', async () => {
    const mock = vi.mocked(callOperation);
    mock.mockImplementation(({ operationId, params }) => {
      expect(operationId).toBe('getFriends');
      const offset = Number(params?.offset ?? 0);
      const n = Number(params?.n ?? 2);
      const all = [1, 2, 3, 4, 5];
      const slice = all.slice(offset, offset + n);
      return Promise.resolve({ url: 'https://api.vrchat.cloud/api/1/friends', data: slice });
    });

    const result = await callReadOperation(
      'getFriends',
      {},
      { page: { enabled: true, size: 2, maxPages: 5 } },
    );

    expect(result.data).toEqual([1, 2, 3, 4, 5]);
    expect(result.page).toEqual({
      pages: 3,
      items: 5,
      pageSize: 2,
      offsetStart: 0,
      truncated: false,
    });
  });

  it.each([10, 3])(
    'pages 10 ordinary and %i VRC+ world favorites without skipping either collection',
    async (plusCount) => {
      process.env.VRCHAT_MCP_SPEC_URL = 'bundled';
      const ordinary = Array.from({ length: 10 }, (_, i) => `world-${i}`);
      const plus = Array.from({ length: plusCount }, (_, i) => `plus-${i}`);
      const offsets: number[] = [];
      vi.mocked(callOperation).mockImplementation(({ params }) => {
        const offset = Number(params?.offset);
        const end = offset + Number(params?.n);
        offsets.push(offset);
        return Promise.resolve({
          url: 'https://api.vrchat.cloud/api/1/worlds/favorites',
          data: [...ordinary.slice(offset, end), ...plus.slice(offset, end)],
        });
      });

      const result = await callReadOperation(
        'getFavoritedWorlds',
        {},
        { page: { size: 2, maxItems: 30 } }
      );
      const expected = [...ordinary, ...plus];
      expect(result.page).toMatchObject({ items: expected.length, truncated: false });
      expect(offsets).toEqual([0, 2, 4, 6, 8, 10]);
      expect(result.data).toEqual(expect.arrayContaining(expected));
    }
  );

  it('uses the operation page maximum to continue a full active-instance page', async () => {
    process.env.VRCHAT_MCP_SPEC_URL = 'bundled';
    vi.mocked(callOperation)
      .mockResolvedValueOnce({ url: 'first', data: Array.from({ length: 50 }, (_, id) => ({ id })) })
      .mockResolvedValueOnce({ url: 'second', data: [{ id: 50 }] });
    const result = await callReadOperation('getActiveInstances', {}, { page: { maxPages: 2 } });
    expect(result.page).toMatchObject({ pages: 2, items: 51, pageSize: 50, truncated: false });
    expect(callOperation).toHaveBeenNthCalledWith(2, {
      operationId: 'getActiveInstances', params: { offset: 50, n: 50 },
    });
    await expect(callReadOperation('getActiveInstances', {}, { page: { size: 51 } })).rejects.toThrow('50');
    await expect(callReadOperation('getActiveInstances', { n: 100 }, { page: {} })).rejects.toThrow('50');
    expect(callOperation).toHaveBeenCalledTimes(2);
  });

  it('honors an explicit next page and a full final page', async () => {
    vi.mocked(callOperation)
      .mockResolvedValueOnce({ url: 'first', data: { results: [1], hasNext: true } })
      .mockResolvedValueOnce({ url: 'last', data: { results: [2, 3], hasNext: false } });
    const result = await callReadOperation('getFriends', {}, { page: { size: 2, maxPages: 2 } });
    expect(result.data).toEqual([1, 2, 3]);
    expect(result.page).toMatchObject({ pages: 2, items: 3, truncated: false });
    expect(callOperation).toHaveBeenLastCalledWith({ operationId: 'getFriends', params: { offset: 1, n: 2 } });
  });

  it('marks a short final page truncated if maxItems discards rows', async () => {
    vi.mocked(callOperation).mockResolvedValueOnce({ url: 'https://example.test', data: [1, 2, 3, 4] });
    const result = await callReadOperation(
      'getFriends', {}, { page: { enabled: true, size: 50, maxItems: 2 } }
    );
    expect(result.data).toEqual([1, 2]);
    expect(result.page).toMatchObject({ pages: 1, items: 2, truncated: true });
  });

  it('marks pagination truncated when maxItems reached', async () => {
    const mock = vi.mocked(callOperation);
    mock.mockResolvedValue({ url: 'https://api.vrchat.cloud/api/1/friends', data: [1, 2] });

    const result = await callReadOperation(
      'getFriends',
      {},
      { page: { enabled: true, size: 2, maxPages: 5, maxItems: 3 } },
    );

    expect(result.data).toEqual([1, 2, 1]);
    expect(result.page).toEqual({
      pages: 2,
      items: 3,
      pageSize: 2,
      offsetStart: 0,
      truncated: true,
    });
  });

  it('paginates object responses with posts arrays', async () => {
    const mock = vi.mocked(callOperation);
    mock.mockImplementation(({ params }) => {
      const offset = Number(params?.offset ?? 0);
      const posts = [{ id: `post_${offset}` }];
      return Promise.resolve({ url: 'https://api.vrchat.cloud/api/1/friends', data: { posts } });
    });

    const result = await callReadOperation(
      'getFriends',
      {},
      { page: { enabled: true, size: 1, maxPages: 2 } },
    );

    expect(result.data).toEqual([{ id: 'post_0' }, { id: 'post_1' }]);
    expect(result.page).toMatchObject({ pages: 2, items: 2, truncated: true });
  });

  it('maps number to n in params', async () => {
    const mock = vi.mocked(callOperation);
    mock.mockResolvedValue({ url: 'https://api.vrchat.cloud/api/1/friends', data: [] });
    await callReadOperation('getFriends', { number: 3 }, { page: { enabled: false } });
    expect(mock).toHaveBeenCalledWith({
      operationId: 'getFriends',
      params: { n: 3 },
    });
  });

  it('includes meta when requested', async () => {
    const mock = vi.mocked(callOperation);
    mock.mockResolvedValue({ url: 'https://api.vrchat.cloud/api/1/config', data: { ok: true } });
    const result = await callReadOperation('getConfig', {}, { includeMeta: true });
    expect(result.url).toBe('https://api.vrchat.cloud/api/1/config');
  });

  it('throws on pagination for non-offset endpoints', async () => {
    const mock = vi.mocked(callOperation);
    mock.mockResolvedValue({ url: 'https://api.vrchat.cloud/api/1/config', data: { ok: true } });
    await expect(
      callReadOperation('getConfig', {}, { page: { enabled: true } }),
    ).rejects.toThrow(/Pagination not supported/);
  });
});
