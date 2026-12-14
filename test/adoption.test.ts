import { describe, expect, it } from 'vitest';
import { downloadTotals, mergeTraffic } from '../scripts/metrics/adoption.js';

const rows = [
  { timestamp: '2026-12-11T00:00:00Z', count: 4, uniques: 2 },
  { timestamp: '2026-12-12T00:00:00Z', count: 3, uniques: 2 },
];
const snapshot = {
  views: { count: 7, uniques: 3, views: rows },
  clones: { count: 7, uniques: 3, clones: rows },
};

describe('maintainer adoption snapshots', () => {
  it('deduplicates repeated windows and preserves GitHub period uniques', () => {
    const first = mergeTraffic({}, snapshot);
    const history = mergeTraffic(first, snapshot);
    expect(history).toEqual(first);
    expect(Object.keys(history.views)).toHaveLength(2);
    expect(history.windows['views/2026-12-11/2026-12-12']).toEqual({ count: 7, uniques: 3 });
  });

  it('compares complete UTC days and leaves missing periods unknown', () => {
    const history = mergeTraffic({}, snapshot);
    for (let i = 1; i <= 14; i++) {
      history.downloads['2026-12-' + String(i).padStart(2, '0')] = i <= 7 ? 3 : 1;
    }
    history.downloads['2026-12-15'] = 99;
    const periods = downloadTotals(history, new Date('2026-12-15T05:30:00Z'));
    expect(periods[0]).toEqual({ days: 7, through: '2026-12-14', downloads: 7, previous: 21 });
    expect(periods[1]).toMatchObject({ downloads: null, previous: null });
  });
});
