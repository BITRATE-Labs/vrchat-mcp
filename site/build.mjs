import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const out = new URL('dist/', root);
const manifest = JSON.parse(await readFile(new URL('../package.json', root), 'utf8'));
const html = (await readFile(new URL('index.html', root), 'utf8'))
  .replace('{{minimumNode}}', manifest.engines.node.replace(/^>=/, ''))
  .replace('{{version}}', manifest.version)
  .replace('{{package}}', manifest.name + '@' + manifest.version);

await mkdir(out, { recursive: true });
await writeFile(new URL('index.html', out), html);
await copyFile(new URL('../assets/logo.svg', root), new URL('logo.svg', out));
for (const file of ['site.css', 'setup.js']) {
  await copyFile(new URL(file, root), new URL(file, out));
}
