// Copy the brand logos listed in src/logos.mjs out of the lobe-icons package into static/logos/.
// usage: npm pack @lobehub/icons-static-svg && tar -xzf lobehub-icons-static-svg-*.tgz
//        node tools/vendor-logos.mjs path/to/package/icons
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { ALL_LOGOS } from '../src/logos.mjs';

const src = process.argv[2];
if (!src) { console.error('usage: node tools/vendor-logos.mjs <lobe-icons package>/icons'); process.exit(1); }
const out = new URL('../static/logos/', import.meta.url);
mkdirSync(out, { recursive: true });
let n = 0; const missing = [];
for (const f of ALL_LOGOS) {
  const p = `${src}/${f}.svg`;
  if (!existsSync(p)) { missing.push(f); continue; }
  // drop the 1em size and inline style so the file scales to whatever box shows it
  const svg = readFileSync(p, 'utf8').replace(/\s(width|height)="1em"/g, '').replace(/\sstyle="[^"]*"/, '');
  writeFileSync(new URL(`${f}.svg`, out), svg); n++;
}
const pkg = JSON.parse(readFileSync(`${src}/../package.json`, 'utf8'));
writeFileSync(new URL('NOTICE.txt', out), `Logo files in this folder come from lobe-icons (${pkg.name} ${pkg.version}),
https://github.com/lobehub/lobe-icons, released under the MIT License, Copyright (c) LobeHub.

Each logo is a trademark of its owner. Sporelink shows a logo only to identify that company's
models or inference service in real market data. No endorsement is implied.
`);
console.log(`copied ${n} logos${missing.length ? `; not in the package: ${missing.join(', ')}` : ''}`);
