import type { HandlerMap } from 'openapi-backend';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
import YAML from 'yaml';

const DEFAULT_SPEC_URL = new URL('../fixtures/spec.yaml', import.meta.url);

export async function loadSpec(specPath?: string | URL): Promise<unknown> {
  const target =
    specPath === undefined
      ? DEFAULT_SPEC_URL
      : typeof specPath === 'string'
        ? pathToFileURL(specPath)
        : specPath;

  return YAML.parse(await readFile(target, 'utf8'));
}

export function collectOperationIds(spec: unknown): Set<string> {
  const paths = (spec as { paths?: Record<string, Record<string, unknown>> }).paths ?? {};
  const ids = new Set<string>();
  for (const pathItem of Object.values(paths)) {
    for (const operation of Object.values(pathItem)) {
      const operationId = (operation as { operationId?: unknown }).operationId;
      if (typeof operationId === 'string') ids.add(operationId);
    }
  }
  return ids;
}

export function collectSecuritySchemes(spec: unknown): Set<string> {
  const schemes = (spec as { components?: { securitySchemes?: Record<string, unknown> } })
    .components?.securitySchemes;
  return new Set(Object.keys(schemes ?? {}));
}

export function filterHandlers(handlers: HandlerMap, operationIds: Set<string>) {
  const frameworkHandlers = new Set(['notFound', 'validationFail', 'postResponseHandler']);
  return Object.fromEntries(
    Object.entries(handlers).filter(([key]) => frameworkHandlers.has(key) || operationIds.has(key))
  );
}
