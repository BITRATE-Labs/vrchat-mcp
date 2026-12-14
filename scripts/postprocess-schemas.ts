import { readFile, writeFile } from 'node:fs/promises';

const targetPath = process.argv[2];
if (!targetPath) throw new Error('Usage: tsx scripts/postprocess-schemas.ts <path>');
const original = await readFile(targetPath, 'utf8');
let content = original;

// Generator/runtime compatibility: openapi-zod-client emits Zod 3 record calls.
content = content.replace(/^\/\/ @ts-nocheck\r?\n/, '');
content = content.replace(/\bz\s+\.record\(/g, 'z.record(');
content = content.replace(/z\.record\(z\.string\(\)\)/g, 'z.record(z.string(), z.string())');
content = content.replace(/z\.record\(\s*\n(?!\s*z\.string\(\),)/g, 'z.record(z.string(),\n');
let previousContent: string;
do {
  previousContent = content;
  content = content.replace(
    /z\.record\((?!z\.string\(\),)([^,\n]+)\)/g,
    'z.record(z.string(), $1)'
  );
} while (content !== previousContent);
content = content.replace(/z\.instanceof\(File\)/g, 'z.any()');

// additionalProperties:false must reject populated objects, not strip them to {}.
// Otherwise this first union branch swallows SentNotification/NotificationV2 payloads.
content = content.replace(
  /const NotificationEmpty = z\.object\(\{\}\)\.partial\(\);/,
  'const NotificationEmpty = z.object({}).strict();'
);

// openapi-zod-client 1.18.3 ignores nullable siblings of $ref. Work only on
// simple references declared nullable by this input, within their own model.
type Property = { $ref?: string; nullable?: boolean };
type Model = { properties?: Record<string, Property> };
function preserveNullableRefs(source: string, models: Record<string, Model>): string {
  return source
    .split(/(?=^const \w+ = )/m)
    .map((block) => {
      const name = /^const (\w+) = /.exec(block)?.[1];
      const props = name && models[name]?.properties;
      if (!props) return block;
      return block.replace(
        /\b(\w+): (\w+)(\.optional\(\))?(?=[, }]|\.default\()/g,
        (original: string, field: string, ref: string, optional?: string) => {
          const property = props[field];
          if (!property?.nullable || property.$ref !== '#/components/schemas/' + ref)
            return original;
          return field + ': ' + ref + (optional ? '.nullish()' : '.nullable()');
        }
      );
    })
    .join('');
}

const specPath = process.argv[3];
if (specPath) {
  const spec = JSON.parse(await readFile(specPath, 'utf8')) as {
    components: { schemas: Record<string, Model> };
  };
  content = preserveNullableRefs(content, spec.components.schemas);
}

// Live GET /worlds/favorites still returns full packages with created_at:null
// (reproduced 2026-09-08). Search uses LimitedUnityPackage, not this workaround.
content = content.replace(
  /(const UnityPackage = z[\s\S]*?\n\s+created_at: z\.string\(\)\.datetime\(\{ offset: true \}\)\.optional\(\))(,)/,
  '$1.nullish()$2'
);

// Live GET /avatars/{avatarId} returns acknowledgements:null (2026-09-08).
content = content.replace(
  /(const Avatar = z[\s\S]*?\n\s+acknowledgements: )z\.string\(\)\.optional\(\)(,)/,
  '$1z.string().nullish()$2'
);
if (content !== original) await writeFile(targetPath, content, 'utf8');
