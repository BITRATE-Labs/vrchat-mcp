import { readFile } from 'node:fs/promises';
import YAML from 'yaml';
import { dereference } from '@apidevtools/json-schema-ref-parser';
import { z } from 'zod';
import { schemas as generatedSchemas } from '../../../src/generated/vrchat-schemas.js';

const TEST_SPEC_URL = new URL('../spec.yaml', import.meta.url);

function buildGeneratedComponentSchemas(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [name, schema] of Object.entries(generatedSchemas as Record<string, unknown>)) {
    try {
      result[name] = z.toJSONSchema(schema as z.ZodTypeAny, {
        // mock-json-schema expects one type per field and cannot synthesize hex colors.
        target: 'openapi-3.0',
        override({ jsonSchema }) {
          const { pattern } = jsonSchema;
          if (pattern === '^[0-9A-Fa-f]{6}$' || pattern === '^([0-9A-Fa-f]{6})?$') {
            jsonSchema.example = '336699';
          }
        },
      });
    } catch {
      // skip non-Zod entries
    }
  }
  return result;
}

const raw = await readFile(TEST_SPEC_URL, 'utf8');
const parsed: unknown = YAML.parse(raw);
const dereferenced = await dereference(parsed as Record<string, unknown>, {
  dereference: { circular: 'ignore' },
});

const specComponentSchemas =
  (dereferenced as { components?: { schemas?: Record<string, unknown> } }).components?.schemas ??
  {};

export const componentSchemas = {
  ...specComponentSchemas,
  ...buildGeneratedComponentSchemas(),
};
