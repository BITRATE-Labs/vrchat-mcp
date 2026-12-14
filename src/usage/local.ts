import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { z } from 'zod';
import pkg from '../../package.json' with { type: 'json' };

const weekSchema = z.object({
  week: z.iso.date(),
  version: z.string().regex(/^\d+\.\d+\.\d+(?:[-+.][0-9A-Za-z]+)*$/),
  days: z.int().min(0).max(127),
  reads: z.int().nonnegative(),
  failures: z.int().nonnegative(),
});

function usageDirectory() {
  return join(homedir(), '.vrchat-mcp');
}

function usageFile() {
  return join(usageDirectory(), 'usage.sqlite');
}

// One row per UTC week. The bit mask deduplicates active days across short-lived processes.
export function recordRead(success: boolean, now = new Date()): void {
  try {
    const day = (now.getUTCDay() + 6) % 7;
    const monday = new Date(now);
    monday.setUTCDate(now.getUTCDate() - day);
    const week = monday.toISOString().slice(0, 10);
    mkdirSync(usageDirectory(), { recursive: true, mode: 0o700 });
    const db = new Database(usageFile(), { timeout: 50 });
    try {
      db.exec(`CREATE TABLE IF NOT EXISTS usage (
        week TEXT PRIMARY KEY, version TEXT, days INTEGER, reads INTEGER, failures INTEGER
      ) STRICT`);
      db.prepare(
        `INSERT INTO usage VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(week) DO UPDATE SET
          version = excluded.version, days = days | excluded.days,
          reads = reads + excluded.reads, failures = failures + excluded.failures`
      ).run(week, pkg.version, success ? 1 << day : 0, Number(success), Number(!success));
      db.exec(
        'DELETE FROM usage WHERE week NOT IN (SELECT week FROM usage ORDER BY week DESC LIMIT 8)'
      );
    } finally {
      db.close();
    }
  } catch {
    // Optional local counters must never change a tool result or reveal local paths.
  }
}

export function showUsage() {
  if (!existsSync(usageFile())) return [];
  const db = new Database(usageFile(), { readonly: true, fileMustExist: true });
  try {
    return db
      .prepare('SELECT week, version, days, reads, failures FROM usage ORDER BY week DESC LIMIT 8')
      .all()
      .map((row) => {
        const { week, version, days, reads, failures } = weekSchema.parse(row);
        return {
          week,
          version,
          activeDays: days.toString(2).replaceAll('0', '').length,
          reads,
          failures,
        };
      });
  } finally {
    db.close();
  }
}

export function resetUsage(): void {
  rmSync(usageFile(), { force: true });
}
