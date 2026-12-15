import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { z } from 'zod';

const number = z.int().nonnegative();
const day = z.iso.date();
const dailyTraffic = z.object({ timestamp: z.iso.datetime(), count: number, uniques: number });
const counts = z.object({ count: number, uniques: number });
const traffic = z.object({
  views: counts.extend({ views: z.array(dailyTraffic).min(1) }),
  clones: counts.extend({ clones: z.array(dailyTraffic).min(1) }),
});
const downloads = z.object({ downloads: z.array(z.object({ day, downloads: number })) });
const historySchema = z.object({
  downloads: z.record(day, number).default({}),
  views: z.record(day, counts).default({}),
  clones: z.record(day, counts).default({}),
  // GitHub deduplicates users across its reporting window. Never add daily uniques.
  windows: z.record(z.string(), counts).default({}),
});
type History = z.infer<typeof historySchema>;

export function mergeTraffic(previous: unknown, snapshot: unknown): History {
  const history = historySchema.parse(previous);
  const { views, clones } = traffic.parse(snapshot);
  function merge(
    kind: 'views' | 'clones',
    rows: z.infer<typeof dailyTraffic>[],
    total: z.infer<typeof counts>
  ) {
    const dates = rows.map((row) => row.timestamp.slice(0, 10)).sort();
    for (const row of rows) history[kind][row.timestamp.slice(0, 10)] = counts.parse(row);
    history.windows[[kind, dates[0], dates.at(-1)].join('/')] = counts.parse(total);
  }
  merge('views', views.views, views);
  merge('clones', clones.clones, clones);
  return history;
}

function dateBefore(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() - days);
  return result.toISOString().slice(0, 10);
}

export function downloadTotals(history: History, today: Date) {
  const sum = (length: number, offset: number) => {
    let total = 0;
    for (let i = 1; i <= length; i++) {
      const value = history.downloads[dateBefore(today, offset + i)];
      if (value === undefined) return null;
      total += value;
    }
    return total;
  };
  return [7, 30, 90].map((days) => ({
    days,
    through: dateBefore(today, 1),
    downloads: sum(days, 0),
    previous: sum(days, days),
  }));
}

function githubCounts(kind: 'views' | 'clones'): unknown {
  const path = 'repos/BITRATE-Labs/vrchat-mcp/traffic/' + kind;
  return JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', timeout: 20000 }));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 2 || (args.length && args[0] !== '--github')) {
    throw new Error('Usage: npm run metrics:adoption -- [--github [traffic.json]]');
  }
  const file = '.cache/adoption.json';
  let history = historySchema.parse(
    existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : {}
  );
  const today = new Date();
  const range = dateBefore(today, 180) + ':' + dateBefore(today, 1);
  const response = await fetch(
    'https://api.npmjs.org/downloads/range/' + range + '/@basicbit%2Fvrchat-mcp',
    { signal: AbortSignal.timeout(20000) }
  );
  if (!response.ok) throw new Error('npm downloads request returned HTTP ' + response.status);
  for (const row of downloads.parse(await response.json()).downloads) {
    history.downloads[row.day] = row.downloads;
  }
  if (args[0] === '--github') {
    const snapshot: unknown = args[1]
      ? JSON.parse(await readFile(args[1], 'utf8'))
      : { views: githubCounts('views'), clones: githubCounts('clones') };
    const { views, clones } = traffic.parse(snapshot);
    history = mergeTraffic(history, { views, clones });
    console.table({ views: counts.parse(views), clones: counts.parse(clones) });
  }
  await mkdir('.cache', { recursive: true });
  const temporary = file + '.' + process.pid;
  await writeFile(temporary, JSON.stringify(history, null, 2) + '\n', { mode: 0o600 });
  await rename(temporary, file);
  console.table(downloadTotals(history, today));
  console.log(
    'Local history saved to ' +
      file +
      '. Incomplete periods are null. Downloads do not measure active users.'
  );
}

if (import.meta.main) await main();
