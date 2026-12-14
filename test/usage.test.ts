import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import Database from 'better-sqlite3';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import pkg from '../package.json' with { type: 'json' };
import { recordRead, resetUsage, showUsage } from '../src/usage/local.js';
import { UsageMcpServer } from '../src/usage/server.js';

vi.mock(import('node:os'), async (original) => ({
  ...(await original()),
  homedir: vi.fn(),
}));

let home: string;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'vrchat-mcp-usage-'));
  vi.mocked(homedir).mockReturnValue(home);
  vi.stubEnv('VRCHAT_MCP_USAGE', 'local');
  vi.stubEnv('DO_NOT_TRACK', undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(home, { recursive: true, force: true });
});

const diagnostics = [
  'vrchat_auth_status',
  'vrchat_config_get',
  'vrchat_system_time',
  'vrchat_operations',
  'vrchat_operation_details',
  'vrchat_read',
  'vrchat_status_page_overview',
  'vrcx_db_status',
];

async function withClient(run: (client: Client) => Promise<void>) {
  const server = new UsageMcpServer({ name: 'test', version: '0' });
  const client = new Client({ name: 'test', version: '0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const annotations = { readOnlyHint: true };
  const ok = { content: [{ type: 'text' as const, text: 'private result' }] };
  for (const name of diagnostics) server.registerTool(name, { annotations }, () => ok);
  server.registerTool('write', { annotations: { readOnlyHint: false } }, () => ok);
  server.registerTool('unannotated', {}, () => ok);
  server.registerTool('vrchat_me', { annotations }, () => ok);
  server.registerTool(
    'vrchat_world',
    {
      annotations,
      inputSchema: z.strictObject({ name: z.string() }),
    },
    ({ name }) => {
      if (name === 'throw') throw new Error('private error');
      return { ...ok, isError: name === 'failure' };
    }
  );
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    await run(client);
  } finally {
    await client.close();
    await server.close();
  }
}

it.each([
  [undefined, undefined],
  ['true', undefined],
  ['local', '1'],
])('records nothing with VRCHAT_MCP_USAGE=%s and DO_NOT_TRACK=%s', async (usage, dnt) => {
  vi.stubEnv('VRCHAT_MCP_USAGE', usage);
  vi.stubEnv('DO_NOT_TRACK', dnt);
  await withClient(async (client) => {
    await client.callTool({ name: 'vrchat_me' });
  });
  expect(showUsage()).toEqual([]);
  expect(existsSync(join(home, '.vrchat-mcp'))).toBe(false);
});

it('only counts completed curated reads, without persisting call details', async () => {
  await withClient(async (client) => {
    await client.listTools();
    for (const name of [...diagnostics, 'write', 'unannotated']) await client.callTool({ name });
    await client.callTool({ name: 'vrchat_world', arguments: { invalid: true } });
    expect(showUsage()).toEqual([]);
    const read = (name: string) => client.callTool({ name: 'vrchat_world', arguments: { name } });
    expect((await read('private input')).content).toEqual([
      { type: 'text', text: 'private result' },
    ]);
    expect((await read('failure')).isError).toBe(true);
    expect((await read('throw')).isError).toBe(true);
  });
  expect(showUsage()).toMatchObject([
    { version: pkg.version, activeDays: 1, reads: 1, failures: 2 },
  ]);
  const bytes = readFileSync(join(home, '.vrchat-mcp', 'usage.sqlite'));
  for (const text of ['private input', 'private result', 'private error', 'vrchat_world']) {
    expect(bytes.includes(text)).toBe(false);
  }
});

it('deduplicates successful UTC days across calls and starts a new week on Monday', () => {
  recordRead(true, new Date('2026-12-07T00:00:00Z'));
  recordRead(true, new Date('2026-12-07T12:00:00Z'));
  recordRead(true, new Date('2026-12-13T23:59:59Z'));
  recordRead(false, new Date('2026-12-14T00:00:00Z'));
  expect(showUsage()).toEqual([
    { week: '2026-12-14', version: pkg.version, activeDays: 0, reads: 0, failures: 1 },
    { week: '2026-12-07', version: pkg.version, activeDays: 2, reads: 3, failures: 0 },
  ]);
  resetUsage();
  expect(showUsage()).toEqual([]);
  expect(existsSync(join(home, '.vrchat-mcp', 'usage.sqlite'))).toBe(false);
});

it('keeps at most eight weeks', () => {
  for (let i = 0; i < 10; i++) recordRead(true, new Date(Date.UTC(2026, 0, 5 + 7 * i)));
  const weeks = showUsage();
  expect(weeks).toHaveLength(8);
  expect(weeks.at(-1)?.week).toBe('2026-01-19');
});

it('refuses to export arbitrary text from a modified local database', () => {
  recordRead(true);
  const db = new Database(join(home, '.vrchat-mcp', 'usage.sqlite'));
  try {
    db.exec("UPDATE usage SET version = 'private input'");
  } finally {
    db.close();
  }
  expect(showUsage).toThrow();
});

it('leaves tool results intact when local storage is unavailable', async () => {
  writeFileSync(join(home, '.vrchat-mcp'), 'blocked');
  await withClient(async (client) => {
    expect((await client.callTool({ name: 'vrchat_me' })).content).toEqual([
      { type: 'text', text: 'private result' },
    ]);
  });
});
