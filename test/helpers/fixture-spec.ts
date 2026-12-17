import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { clearSpecCache } from '../../src/core/spec.js';

const fixtureSpecPath = path.join(process.cwd(), 'test', 'fixtures', 'spec.yaml');

function loadFixture() {
  process.env.VRCHAT_MCP_SPEC_URL = fixtureSpecPath;
  clearSpecCache();
}

function restoreSpec(previous?: string) {
  if (previous === undefined) delete process.env.VRCHAT_MCP_SPEC_URL;
  else process.env.VRCHAT_MCP_SPEC_URL = previous;
  clearSpecCache();
}

export function useSuiteSpec() {
  const previous = process.env.VRCHAT_MCP_SPEC_URL;
  beforeAll(loadFixture);
  afterAll(() => restoreSpec(previous));
}

export function useTestSpec() {
  const previous = process.env.VRCHAT_MCP_SPEC_URL;
  beforeEach(loadFixture);
  afterEach(() => restoreSpec(previous));
}
