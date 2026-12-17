import type { OperationDef } from './spec.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

export function getText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function rawOperation(raw: unknown, op: OperationDef): Record<string, unknown> | undefined {
  if (!isRecord(raw)) return undefined;
  const paths = raw.paths;
  if (!isRecord(paths)) return undefined;
  const pathItem = paths[op.path];
  if (!isRecord(pathItem)) return undefined;
  const methodEntry = pathItem[op.method.toLowerCase()];
  return isRecord(methodEntry) ? methodEntry : undefined;
}
