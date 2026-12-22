// Build: node build.mjs  ->  dist/ (static site, open dist/index.html or serve the folder)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import crypto from 'crypto';
import { createRequire } from 'module';
import { forest, panel, mascotSVG, cloudSVG, sporeSVG, coinSVG, markPath } from './src/art.mjs';
import { page } from './src/ui.mjs';
import { SITE_URL, NOINDEX } from './src/data.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const write = (rel, s) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const copyDir = (from, to) => { for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); copyDir(a, b); } else fs.copyFileSync(a, b); } };

// ---------- art ----------
const A = 'assets/art/';
const art = {
  // the mushroom forest: hero (background + swaying foreground, day and night), footer, scenes
  'hero-day.svg': forest({ seed: 7, parts: ['sky', 'land'] }),
  'hero-fore-day.svg': forest({ seed: 7, parts: ['fore'], foreScale: 1.5 }),
  'hero-night.svg': forest({ seed: 7, parts: ['sky', 'land'], time: 'night' }),
  'hero-fore-night.svg': forest({ seed: 7, parts: ['fore'], time: 'night', foreScale: 1.5 }),
  'valley-day.svg': forest({ seed: 12, h: 700, horizon: 0.4, canopy: false, rays: false, path: false, foreScale: 0.7 }),
  'valley-night.svg': forest({ seed: 12, h: 700, horizon: 0.4, canopy: false, rays: false, path: false, foreScale: 0.7, time: 'night' }),
  'scene-meadow.svg': forest({ seed: 31, horizon: 0.58, foreScale: 1.1 }),
  'scene-wheat.svg': forest({ kind: 'autumn', seed: 44, horizon: 0.55 }),
  'scene-poppies.svg': forest({ kind: 'toadstool', seed: 52, horizon: 0.58, fore: 'full' }),
  'scene-river.svg': forest({ kind: 'stream', seed: 19, horizon: 0.45, path: false, fore: 'none' }),
  'scene-pond.svg': forest({ kind: 'pool', seed: 63, horizon: 0.6, path: false }),
  'scene-night.svg': forest({ seed: 71, horizon: 0.6, time: 'night' }),
  'panel-flowers.svg': panel({ kind: 'flowers', seed: 21 }),
  'panel-reeds.svg': panel({ kind: 'reeds', seed: 23, tint: 'green' }),
  'panel-sky.svg': panel({ kind: 'meadow', seed: 25, tint: 'sky' }),
  'panel-warm.svg': panel({ kind: 'flowers', seed: 27, tint: 'warm' }),
  'panel-meadow.svg': panel({ kind: 'plain', seed: 29, tint: 'green' }),
  'panel-ferns.svg': panel({ kind: 'ferns', seed: 33, tint: 'green' }),
  'priv-1.svg': panel({ kind: 'reeds', seed: 41, tint: 'sky' }),
  'priv-2.svg': panel({ kind: 'meadow', seed: 43, tint: 'warm' }),
  'priv-3.svg': panel({ kind: 'flowers', seed: 45, tint: 'grey' }),
  'priv-4.svg': panel({ kind: 'ferns', seed: 47, tint: 'green' }),
  'm-bandana.svg': mascotSVG({ id: 'a' }),
  'm-glasses.svg': mascotSVG({ id: 'b', costume: 'glasses' }),
  'm-shades.svg': mascotSVG({ id: 'c', costume: 'shades' }),
  'm-sleepy.svg': mascotSVG({ id: 'd', costume: 'sleepy' }),
  'm-ochre.svg': mascotSVG({ id: 'e', cap: 'ochre', look: 'up' }),
  'm-red.svg': mascotSVG({ id: 'f', cap: 'red', look: 'down' }),
  'm-headset.svg': mascotSVG({ id: 'g', costume: 'headset', cap: 'plum' }),
  'm-crown.svg': mascotSVG({ id: 'h', costume: 'crown', cap: 'red' }),
  'm-moss.svg': mascotSVG({ id: 'i', cap: 'moss', look: 'up' }),
  'spore.svg': sporeSVG(),
  'coin.svg': coinSVG(),
  'favicon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#142623"/>${markPath('#d9efea', 3, 2.6, 18)}</svg>`,
};
['brown', 'red', 'ochre', 'plum', 'moss', 'brown'].forEach((cap, i) => { art[`mini-${i}.svg`] = mascotSVG({ id: 'n' + i, cap, filter: false, look: i % 2 ? 'up' : 'lost', costume: i === 3 ? 'glasses' : i === 5 ? 'headset' : 'bandana' }); });
[1, 2, 3, 4].forEach((i) => { art[`cloud-${i}.svg`] = cloudSVG(i * 13); });
art['m-hero-body.svg'] = mascotSVG({ id: 'hm', part: 'body' });
for (const [k, v] of Object.entries(art)) write(A + k, v);

// ---------- rasterise the watercolour art ----------
// The SVGs use turbulence/displacement filters. Phones re-run those filters on every repaint
// (each tap, each scroll tile), which froze the page. So every filtered SVG is rendered once
// here to WebP (a large and a small size), and pages use the bitmaps.
const RASTER = {}; // name -> { w, small }
const big = (names, w, small) => names.forEach((n) => (RASTER[n] = { w, small }));
big(['hero-day', 'hero-fore-day', 'hero-night', 'hero-fore-night', 'valley-day', 'valley-night'], 2400, 1200);
big(Object.keys(art).filter((k) => /^scene-/.test(k)).map((k) => k.slice(0, -4)), 1800, 960);
big(Object.keys(art).filter((k) => /^(panel|priv)-/.test(k)).map((k) => k.slice(0, -4)), 1400, 760);
big(['cloud-1', 'cloud-2', 'cloud-3', 'cloud-4'], 900, 0);
big(Object.keys(art).filter((k) => /^m-/.test(k)).map((k) => k.slice(0, -4)), 640, 0);
big(['coin'], 600, 0);
let rasterOK = false;
try {
  const req = createRequire(import.meta.url);
  const { chromium } = req('playwright');
  const CACHE = path.join(ROOT, '.cache', 'raster'); fs.mkdirSync(CACHE, { recursive: true });
  const browser = await chromium.launch();
  const pg = await browser.newPage();
  await pg.setContent('<html><body></body></html>');
  let made = 0, cached = 0;
  for (const [name, o] of Object.entries(RASTER)) {
    const svg = art[name + '.svg'];
    const vb = svg.match(/viewBox="([\d.\s-]+)"/)[1].split(/\s+/).map(Number);
    const w = o.w, h = Math.round((w * vb[3]) / vb[2]);
    const key = crypto.createHash('sha1').update(svg + w + 'v2').digest('hex').slice(0, 16);
    const outs = [[name + '.webp', path.join(CACHE, key + '.webp')]];
    if (o.small) outs.push([name + '-s.webp', path.join(CACHE, key + '-s.webp')]);
    if (!outs.every(([, c]) => fs.existsSync(c))) {
      const sized = svg.replace('<svg ', `<svg width="${w}" height="${h}" `);
      const res = await pg.evaluate(async ({ sized, w, h, sw }) => {
        const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
        const img = new Image(); img.src = url; await img.decode();
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
        const out = [c.toDataURL('image/webp', 0.84)];
        if (sw) { const c2 = document.createElement('canvas'); c2.width = sw; c2.height = Math.round(h * sw / w); const x = c2.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, c2.width, c2.height); out.push(c2.toDataURL('image/webp', 0.82)); }
        URL.revokeObjectURL(url); return out;
      }, { sized, w, h, sw: o.small });
      res.forEach((d, i) => fs.writeFileSync(outs[i][1], Buffer.from(d.split(',')[1], 'base64')));
      made++;
    } else cached++;
    outs.forEach(([f, c]) => fs.copyFileSync(c, path.join(OUT, A, f)));
    fs.rmSync(path.join(OUT, A, name + '.svg'));
    RASTER[name].h = h;
  }
  await browser.close();
  rasterOK = true;
  console.log(`rasterised ${made} images (${cached} from cache)`);
} catch (e) {
  console.warn('Rasterising skipped (Playwright/Chromium not available), keeping SVG art:', e.message.split('\n')[0]);
}
// rewrite art references in generated HTML: NAME.svg -> NAME.webp (+ srcset for large art)
const SIZES = (n) => (/^(hero|valley)-/.test(n) ? '100vw' : '(max-width: 980px) 100vw, 50vw');
const rewriteArt = (html) => !rasterOK ? html : html
  .replace(/src="([^"]*assets\/art\/)([a-z0-9-]+)\.svg"/g, (m, pre, n) => {
    const r = RASTER[n]; if (!r) return m;
    return `src="${pre}${n}.webp"` + (r.small ? ` srcset="${pre}${n}-s.webp ${r.small}w, ${pre}${n}.webp ${r.w}w" sizes="${SIZES(n)}"` : '') + ` decoding="async"`;
  })
  .replace(/href="([^"]*assets\/art\/)([a-z0-9-]+)\.svg"/g, (m, pre, n) => (RASTER[n] && !/favicon/.test(n) ? `href="${pre}${n}.webp"` : m));

// ---------- static ----------
copyDir(path.join(ROOT, 'static'), path.join(OUT, 'assets'));

// ---------- the gateway program: its four files, served as-is; net.js zips them in the browser ----------
// (the artifact host serves no .zip, so LICENSE ships as LICENSE.txt and is named LICENSE inside the zip)
{
  const cli = path.join(ROOT, 'cli'), outDir = path.join(OUT, 'assets/cli');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [from, to] of [['sporelink.mjs', 'sporelink.mjs'], ['package.json', 'package.json'], ['README.md', 'README.md'], ['LICENSE', 'LICENSE.txt']]) fs.copyFileSync(path.join(cli, from), path.join(outDir, to));
  console.log(`gateway: v${JSON.parse(fs.readFileSync(path.join(cli, 'package.json'), 'utf8')).version}, ${fs.statSync(path.join(outDir, 'sporelink.mjs')).size} bytes`);
}

// ---------- bundles for usesporelink.com only: wallet sign-in (Privy) and the network (Supabase) ----------
// See src/wallet/app.jsx and src/net/sb.mjs. Skipped with --no-wallet (the Claude artifact has no use
// for them) or when npm install has not run. Each bundle gets a LICENSES.txt for the packages inside it.
const bundle = async ({ name, entry, dir, banner, splitting }) => {
  const req = createRequire(import.meta.url);
  const esbuild = req('esbuild');
  const out = path.join(OUT, dir);
  const r = await esbuild.build({
    entryPoints: { [name]: path.join(ROOT, entry) }, outdir: out, chunkNames: 'c-[hash]',
    bundle: true, format: 'esm', splitting, minify: true, target: 'es2020', platform: 'browser', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' }, legalComments: 'none', logLevel: 'error', metafile: true,
    banner: { js: `/* ${banner}. Third-party licences: ./LICENSES.txt */` },
  });
  // One file with the name, version and licence text of every package inside the bundle.
  const pkgs = new Map();
  for (const f of Object.keys(r.metafile.inputs)) {
    const i = f.lastIndexOf('node_modules/');
    if (i < 0) continue;
    const rest = f.slice(i + 13).split('/');
    const pdir = path.join(ROOT, f.slice(0, i + 13), ...rest.slice(0, rest[0].startsWith('@') ? 2 : 1));
    if (pkgs.has(pdir) || !fs.existsSync(path.join(pdir, 'package.json'))) continue;
    const pj = JSON.parse(fs.readFileSync(path.join(pdir, 'package.json'), 'utf8'));
    const lic = fs.readdirSync(pdir).find((n) => /^(licen[cs]e|copying)(\.|$)/i.test(n));
    pkgs.set(pdir, [`${pj.name}@${pj.version} (${typeof pj.license === 'string' ? pj.license : 'see the licence text'})`, lic ? fs.readFileSync(path.join(pdir, lic), 'utf8').trim() : `${pj.license || 'Licence'}: no licence file in the package`]);
  }
  const byText = new Map(); // the same licence text once, with every package that carries it
  for (const [n, text] of pkgs.values()) byText.set(text, [...(byText.get(text) || []), n]);
  const names = new Set([...pkgs.values()].map(([n]) => n));
  const blocks = [...byText].map(([text, ns]) => `${[...new Set(ns)].sort().join('\n')}\n\n${text}`).sort();
  fs.writeFileSync(path.join(out, 'LICENSES.txt'), `Third-party software in the ${banner} bundle (${dir}/): ${names.size} packages.\n\n${blocks.join('\n\n' + '-'.repeat(72) + '\n\n')}\n`);
  const files = Object.values(r.metafile.outputs);
  return `${files.length} file${files.length === 1 ? '' : 's'}, ${Math.round(files.reduce((a, o) => a + o.bytes, 0) / 1024)} KB`;
};
if (!process.argv.includes('--no-wallet')) {
  try {
    createRequire(import.meta.url).resolve('@privy-io/react-auth');
    console.log(`wallet: ${await bundle({ name: 'app', entry: 'src/wallet/app.jsx', dir: 'assets/js/wallet', banner: 'Sporelink wallet sign-in', splitting: true })}, loaded only when used`);
  } catch (e) {
    console.warn('Wallet bundle skipped:', e.message.split('\n')[0]);
  }
  try {
    createRequire(import.meta.url).resolve('@supabase/postgrest-js');
    console.log(`network: ${await bundle({ name: 'sb', entry: 'src/net/sb.mjs', dir: 'assets/js/net', banner: 'Sporelink network', splitting: false })}`);
  } catch (e) {
    console.warn('Network bundle skipped:', e.message.split('\n')[0]);
  }
}

// ---------- pages ----------
const dir = path.join(ROOT, 'src/pages');
let count = 0;
const listed = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.mjs')).sort()) {
  const mod = await import(pathToFileURL(path.join(dir, f)).href);
  for (const p of mod.default) {
    const depth = p.path.split('/').length - 1;
    write(p.path, rewriteArt(page({ ...p, depth })));
    if (!NOINDEX.includes(p.path)) listed.push(p.path);
    count++;
  }
}
// moved pages: a small page that sends readers on, for links already shared
for (const [from, to, what] of [['blog/usdg-on-robinhood-chain.html', 'built-on-base.html', 'Sporelink is now built on Base']]) {
  write(from, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${SITE_URL}${path.posix.join(path.posix.dirname(from), to)}"><title>${what}</title></head><body><p><a href="${to}">${what}</a></p></body></html>\n`);
}
// sitemap.xml and robots.txt, for the public copy at SITE_URL
const today = new Date().toISOString().slice(0, 10);
listed.sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `  <url><loc>${SITE_URL}${p === 'index.html' ? '' : p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// the web app manifest: on usesporelink.com the site installs as an app from the browser (see ui.mjs head)
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  id: '/', name: 'Sporelink', short_name: 'Sporelink',
  description: 'The open intelligence network: launch AI agents, publish them and run other people’s.',
  start_url: '/', scope: '/', display: 'standalone', background_color: '#0c1a18', theme_color: '#0c1a18',
  icons: [
    { src: 'assets/brand/app-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/brand/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'assets/brand/app-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Launch an agent', url: '/launch.html#launcher' },
    { name: 'The live network', url: '/network.html' },
    { name: 'Live prices', url: '/prices.html' },
  ],
}, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'),`User-agent: *\nDisallow: /admin.html\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
// ---------- share thumbnail: the home hero at 1200x630, cached in .cache/thumb.png (node build.mjs --thumb to redo) ----------
{
  const cached = path.join(ROOT, '.cache', 'thumb.png');
  if (!fs.existsSync(cached) || process.argv.includes('--thumb')) try {
    const req = createRequire(import.meta.url);
    const { chromium } = req('playwright');
    const browser = await chromium.launch();
    const pg = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await pg.goto(pathToFileURL(path.join(OUT, 'index.html')).href, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(800);
    fs.mkdirSync(path.dirname(cached), { recursive: true });
    await pg.screenshot({ path: cached });
    await browser.close();
  } catch (e) {
    console.warn('Share thumbnail skipped (Playwright/Chromium not available):', e.message.split('\n')[0]);
  }
  if (fs.existsSync(cached)) {
    fs.copyFileSync(cached, path.join(OUT, 'thumb.png'));
    console.log(`thumbnail: ${fs.statSync(path.join(OUT, 'thumb.png')).size} bytes`);
  }
}
console.log(`built ${count} pages, ${Object.keys(art).length} art files -> dist/`);
