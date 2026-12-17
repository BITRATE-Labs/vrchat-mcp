import { createInterface } from 'node:readline';

export function parseArgList(raw: string | undefined, fallback: string[]): string[] {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((entry) => String(entry));
    } catch {
      // fall through
    }
  }
  if (trimmed.includes(',')) {
    return trimmed
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
  return trimmed.split(/\s+/).filter(Boolean);
}

export function cleanEnv(env: Record<string, string | undefined>): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (value !== undefined) next[key] = value;
  }
  return next;
}

export async function waitForEnter(timeoutMs?: number): Promise<boolean> {
  if (!process.stdin.isTTY) return false;
  return await new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stderr });
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (timeoutMs && timeoutMs > 0) {
      timer = setTimeout(() => {
        rl.close();
        resolve(false);
      }, timeoutMs);
    }
    rl.question('Press ENTER after you finish logging in...\n', () => {
      if (timer) clearTimeout(timer);
      rl.close();
      resolve(true);
    });
  });
}
