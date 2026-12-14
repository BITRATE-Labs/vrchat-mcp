// The released 3.0 representation supports both the router and openapi-zod-client.
// Only the explicit comparison command makes a network request.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const version = '1.24.0';
const sha256 = '3e7039d1858463b36264c8f74da22e593e1ab19de3c811fd8f38729cd713a72d';
const file = new URL('../src/generated/vrchat-openapi.json', import.meta.url);
const bytes = await readFile(file);
const spec = JSON.parse(bytes.toString());

if (spec.info.version !== version || createHash('sha256').update(bytes).digest('hex') !== sha256) {
  throw new Error(
    'Unexpected API definition. Review the release and checksum in docs/spec-drift.md.'
  );
}

function operations(input) {
  const result = new Map();
  for (const [path, item] of Object.entries(input.paths)) {
    for (const [method, { operationId }] of Object.entries(item)) {
      if (!operationId) continue;
      if (result.has(operationId)) throw new Error('Duplicate operation: ' + operationId);
      result.set(operationId, method.toUpperCase() + ' ' + path);
    }
  }
  if (!result.size) throw new Error('No operations in OpenAPI document.');
  return result;
}

async function loadCandidate() {
  if (process.argv[3]) return JSON.parse(await readFile(process.argv[3], 'utf8'));
  const url =
    'https://github.com/vrchatapi/specification/releases/latest/download/openapi-3.0.json';
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error('Unable to read upstream API release: HTTP ' + res.status);
  return res.json();
}

const current = operations(spec);
console.log(`Verified community API ${version} (${current.size} operations).`);
if (process.argv[2] === '--compare') {
  const candidate = await loadCandidate();
  const next = operations(candidate);
  console.log(`Candidate ${candidate.info.version} (${next.size} operations).`);
  for (const id of [...new Set([...current.keys(), ...next.keys()])].sort()) {
    const before = current.get(id);
    const after = next.get(id);
    if (before === after) continue;
    console.log(`${id}: ${before ?? '(new)'} -> ${after ?? '(removed)'}`);
    process.exitCode = 1;
  }
}
