// X (Twitter) profile art: node brand/x/make-x.mjs
// Writes avatar and header PNGs next to this file. Everything is drawn from the site's own
// brand mark, mascots, palette and fonts, so the profile matches the website exactly.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { markPath, mascot } from '../../src/art.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FONTS = pathToFileURL(path.join(HERE, '../../static/fonts')).href;
const C = { ink: '#142623', bg: '#d9efea', dot: '#c2ddd7', accent: '#1f6158', sub: '#8aa7a2', body: '#3e5653', cream: '#d9efea' };

const fontCss = `
@font-face{font-family:Pixel;src:url(${FONTS}/geist-pixel.woff2) format("woff2")}
@font-face{font-family:Inst;src:url(${FONTS}/instrument-sans.woff2) format("woff2");font-weight:400 700;font-stretch:75% 100%}
@font-face{font-family:Mono;src:url(${FONTS}/geist-mono.woff2) format("woff2");font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}html,body{background:transparent}`;

// one mascot as an inline <svg>, its filter ids kept unique
const mas = (opts, x, h) => {
  const m = mascot(opts);
  const w = (h * 204) / 222;
  return `<svg class="m" style="left:${x}px;height:${h}px;width:${w}px" viewBox="${m.viewBox}"><defs>${m.defs}</defs>${m.body}</svg>`;
};

// ---------- avatar: the mark, cream on deep teal, sized for X's round crop ----------
const avatar = `<!doctype html><html><head><style>${fontCss}
#a{width:500px;height:500px;background:${C.ink}}</style></head><body>
<svg id="a" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg"><rect width="500" height="500" fill="${C.ink}"/>${markPath(C.cream, 250 - 12 * 12.5, 254 - 12.3 * 12.5, 24 * 12.5)}</svg>
</body></html>`;

// ---------- header 1500x500 ----------
// X lays the avatar over the bottom-left corner, so the text sits high on the left and the
// illustration lives on the right. Nothing important goes in the bottom 60px (cropped on some screens).
// distant trunks: slight taper, a root flare where they meet the ground, a shade side; kept pale so they sit back
const trunk = (x, w, base, col, shade) => {
  const t = w * 0.82, f = w * 0.9;
  return `<path d="M${x - t / 2},-10 L${x + t / 2},-10 C${x + w / 2},${base - 120} ${x + w / 2},${base - 40} ${x + w / 2 + f},${base} L${x - w / 2 - f},${base} C${x - w / 2},${base - 40} ${x - w / 2},${base - 120} ${x - t / 2},-10Z" fill="${col}"/>` +
    `<path d="M${x + t * 0.12},-10 L${x + t / 2},-10 C${x + w / 2},${base - 120} ${x + w / 2},${base - 40} ${x + w / 2 + f},${base} L${x + w * 0.2},${base} C${x + w * 0.2},${base - 60} ${x + t * 0.14},${base - 200} ${x + t * 0.12},-10Z" fill="${shade}"/>`;
};
const trunks = trunk(1468, 40, 452, '#cbe6df', '#c2e0d8') + trunk(978, 30, 456, '#cbe6df', '#c2e0d8') + trunk(1102, 18, 448, '#d1e9e3', '#cae5de') + trunk(1262, 24, 438, '#d1e9e3', '#cae5de');
const tuft = (x, y, s = 1) => `<path d="M${x},${y} q${-3 * s},${-14 * s} ${-9 * s},${-20 * s} M${x},${y} q${1 * s},${-17 * s} ${2 * s},${-26 * s} M${x},${y} q${4 * s},${-12 * s} ${11 * s},${-17 * s}" stroke="#6f9f92" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`;
const shroom = (x, y, s, cap) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-3,0 C-3.5,-8 -2.5,-13 -2,-15 L2,-15 C2.5,-13 3.5,-8 3,0Z" fill="#f0e2c2" stroke="#4a2e1e" stroke-width="1.4"/><path d="M-12,-14 C-12,-24 -6,-29 0,-29 C6,-29 12,-24 12,-14 C6,-12 -6,-12 -12,-14Z" fill="${cap}" stroke="#4a2e1e" stroke-width="1.4"/><ellipse cx="-4" cy="-22" rx="2.6" ry="1.8" fill="#f6ead0"/><ellipse cx="5" cy="-19" rx="2" ry="1.4" fill="#f6ead0"/></g>`;

const header = `<!doctype html><html><head><style>${fontCss}
#h{position:relative;width:1500px;height:500px;overflow:hidden;background:${C.bg} radial-gradient(circle,${C.dot} 1.3px,transparent 1.7px) 0 0/10px 10px}
#h .scene{position:absolute;inset:0}
#h .m{position:absolute;bottom:42px}
.lock{position:absolute;left:96px;top:84px;display:flex;align-items:center;gap:10px;color:${C.ink}}
.lock svg{width:38px;height:38px}
.lock b{font:700 31px/1 Inst;font-stretch:85%;letter-spacing:.2px}
.lock i{font:400 15px/1 Mono;font-style:normal;color:${C.accent};letter-spacing:.12em;text-transform:uppercase;margin-left:18px;padding-left:18px;border-left:1.5px solid #a9cdc3;height:22px;display:flex;align-items:center}
h1{position:absolute;left:92px;top:158px;font:400 66px/64px Pixel;font-variation-settings:"ELSH" 40;letter-spacing:-2.6px;color:${C.ink};display:flex;flex-direction:column}
h1 span+span{color:${C.sub}}
</style></head><body>
<div id="h">
  <svg class="scene" viewBox="0 0 1500 500" xmlns="http://www.w3.org/2000/svg">
    ${trunks}
    <path d="M0,458 C260,452 640,462 900,454 C1040,450 1130,432 1260,436 C1380,440 1450,450 1500,452 L1500,500 L0,500Z" fill="#c3e1d9"/>
    <path d="M0,458 C260,452 640,462 900,454 C1040,450 1130,432 1260,436 C1380,440 1450,450 1500,452" fill="none" stroke="#a6cbc1" stroke-width="2"/>
    ${tuft(946, 456, 1.1)}${tuft(1418, 452, 1.2)}${tuft(1236, 440, .8)}${tuft(1098, 446, .9)}
    ${shroom(926, 458, 1.25, '#c0392b')}${shroom(1452, 454, 1, '#b77a2e')}${shroom(1472, 456, .7, '#8a4b6e')}
    <g fill="#f3ead6"><circle cx="1150" cy="118" r="5"/><circle cx="1196" cy="86" r="3.4"/><circle cx="1238" cy="132" r="4.2"/><circle cx="1102" cy="160" r="3"/><circle cx="1276" cy="96" r="2.6"/></g>
  </svg>
  ${mas({ id: 'xa', cap: 'red', look: 'up' }, 1000, 178)}
  ${mas({ id: 'xc', costume: 'headset', cap: 'plum', look: 'lost' }, 1288, 196)}
  ${mas({ id: 'xb', look: 'lost' }, 1122, 262)}
  <div class="lock"><svg viewBox="0 0 24 24">${markPath(C.ink)}</svg><b>SPORELINK</b><i>The open intelligence network</i></div>
  <h1><span>Agents made by people.</span><span>Run by everyone.</span></h1>
</div>
</body></html>`;

const req = createRequire(import.meta.url);
const { chromium } = req('playwright');
const browser = await chromium.launch();
const shoot = async (html, sel, w, h, scale, out) => {
  const file = path.join(HERE, `.tmp-${path.basename(out, '.png')}.html`);
  fs.writeFileSync(file, html);
  const pg = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await pg.goto(pathToFileURL(file).href);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  await pg.locator(sel).screenshot({ path: path.join(HERE, out) });
  const textRight = await pg.evaluate(() => { const h = document.querySelector('h1'); return h ? Math.round(Math.max(...[...h.children].map((s) => s.getBoundingClientRect().right))) : null; });
  await pg.close();
  fs.unlinkSync(file);
  return textRight;
};
await shoot(avatar, '#a', 500, 500, 2, 'sporelink-x-avatar-1000.png');
await shoot(avatar, '#a', 500, 500, 0.8, 'sporelink-x-avatar-400.png');
const right = await shoot(header, '#h', 1500, 500, 2, 'sporelink-x-header-3000x1000.png');
await shoot(header, '#h', 1500, 500, 1, 'sporelink-x-header-1500x500.png');
await browser.close();
fs.writeFileSync(path.join(HERE, 'sporelink-x-avatar.svg'), avatar.match(/<svg id="a"[\s\S]*?<\/svg>/)[0].replace(' id="a"', ''));
console.log('headline right edge:', right, 'px of 1500');
for (const f of fs.readdirSync(HERE).filter((f) => /\.(png|svg)$/.test(f))) console.log(f, fs.statSync(path.join(HERE, f)).size);
