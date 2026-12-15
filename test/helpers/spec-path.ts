import { fileURLToPath } from 'node:url';

export function resolveSpecPath(fromMetaUrl: string): string {
  return fileURLToPath(new URL('../fixtures/spec.yaml', fromMetaUrl));
}
