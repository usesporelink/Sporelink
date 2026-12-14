// GitHub README art: node brand/github/make-github.mjs
// Writes PNGs into brand/github/out/. Drawn from the site's own mark, mascots, palette, fonts and
// vendored logos, so the repositories look like the website. The terminal images run the real
// gateway (cli/sporelink.mjs) in a throwaway home folder and show exactly what it prints.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { markPath, mascot } from '../../src/art.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '../..');
const OUT = path.join(HERE, 'out');
fs.mkdirSync(OUT, { recursive: true });
const FONTS = pathToFileURL(path.join(ROOT, 'static/fonts')).href;
const LOGO = (f) => pathToFileURL(path.join(ROOT, 'static/logos', f + '.svg')).href;
const C = { ink: '#142623', ink2: '#1c3330', bg: '#d9efea', card: '#eef8f5', dot: '#c2ddd7', accent: '#1f6158', sub: '#8aa7a2', body: '#3e5653', line: '#b9d6ce', cream: '#d9efea', lime: '#b8e03c' };

const css = `
@font-face{font-family:Pixel;src:url(${FONTS}/geist-pixel.woff2) format("woff2")}
@font-face{font-family:Inst;src:url(${FONTS}/instrument-sans.woff2) format("woff2");font-weight:400 700;font-stretch:75% 100%}
@font-face{font-family:Geist;src:url(${FONTS}/geist.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:Mono;src:url(${FONTS}/geist-mono.woff2) format("woff2");font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}html,body{background:transparent}
.dots{background:${C.bg} radial-gradient(circle,${C.dot} 1.3px,transparent 1.7px) 0 0/10px 10px}
.mark{display:inline-block;width:1em;height:1em;vertical-align:-.12em}`;
const mark = (col) => `<svg class="mark" viewBox="0 0 24 24">${markPath(col)}</svg>`;
const mas = (opts, style) => { const m = mascot(opts); return `<svg style="${style}" viewBox="${m.viewBox}"><defs>${m.defs}</defs>${m.body}</svg>`; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------------------------------------------------------------- terminal output, for real
function runCli(cmds, env = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'sporelink-art-'));
  const bin = path.join(home, 'bin');
  fs.mkdirSync(bin);
  fs.copyFileSync(path.join(ROOT, 'cli/sporelink.mjs'), path.join(bin, 'sporelink')); // so it calls itself `sporelink`
  const out = [];
  for (const c of cmds) {
    const argv = c.split(' ');
    let text;
    try {
      text = execFileSync(process.execPath, ['--import', 'data:text/javascript,process.stdout.isTTY=true', path.join(bin, 'sporelink'), ...argv], {
        env: { ...process.env, SPORELINK_HOME: path.join(home, 'h'), ...env }, timeout: c.startsWith('start') ? 2500 : 60000, encoding: 'utf8',
      });
    } catch (e) { text = e.stdout || ''; }
    out.push({ cmd: `sporelink ${c}`, text: text.replace(/\r/g, '').replace(/\n$/, '') });
  }
  fs.rmSync(home, { recursive: true, force: true });
  return out;
}
const ANSI = { 1: 'b', 2: 'd', 31: 'r', 32: 'g', 36: 't' };
const ansiHtml = (s) => {
  let open = [], html = '';
  for (const part of s.split(/(\x1b\[\d+m)/)) {
    const m = part.match(/^\x1b\[(\d+)m$/);
    if (!m) { html += esc(part); continue; }
    if (m[1] === '0') { html += '</span>'.repeat(open.length); open = []; } else { open.push(m[1]); html += `<span class="${ANSI[m[1]] || ''}">`; }
  }
  return html + '</span>'.repeat(open.length);
};
const terminal = (title, blocks, width = 1080) => `<!doctype html><html><head><style>${css}
#t{width:${width}px;padding:22px}
.win{border-radius:14px;background:${C.ink};box-shadow:0 18px 40px -18px #0b1a1880, 0 0 0 1px #ffffff14 inset;overflow:hidden}
.bar{display:flex;align-items:center;gap:8px;padding:13px 16px;border-bottom:1px solid #ffffff14;font:500 13px/1 Geist;color:#9fbab4}
.bar i{width:11px;height:11px;border-radius:50%;background:#2c4541;display:inline-block}
.bar b{margin-left:10px;font-weight:500;color:#cfe3de;display:flex;align-items:center;gap:7px}
.bar b .mark{width:15px;height:15px}
pre{padding:18px 22px 22px;font:400 14px/1.62 Mono;color:#d7e8e4;white-space:pre}
.p{color:#5fd4c4}.c{color:#fff}
.b{font-weight:600;color:#fff}.d{color:#7f9a95}.r{color:#ff8f86}.g{color:#7ee2b8}.t{color:#5fd4c4}
</style></head><body><div id="t"><div class="win"><div class="bar"><i></i><i></i><i></i><b>${mark('#cfe3de')}${esc(title)}</b></div>
<pre>${blocks.map((b) => `<span class="p">$</span> <span class="c">${esc(b.cmd)}</span>${b.text ? '\n' + ansiHtml(b.text) : ''}`).join('\n')}</pre></div></div></body></html>`;

// ---------------------------------------------------------------- gateway banner 1280x400
const gwBanner = `<!doctype html><html><head><style>${css}
#g{position:relative;width:1280px;height:400px;overflow:hidden;border-radius:18px}
.lock{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:10px;color:${C.ink};font:700 27px/1 Inst;font-stretch:85%}
.lock .mark{width:32px;height:32px}
.lock i{font:400 13px/1 Mono;font-style:normal;color:${C.accent};letter-spacing:.14em;text-transform:uppercase;margin-left:14px;padding-left:14px;border-left:1.5px solid #a9cdc3;height:20px;display:flex;align-items:center}
h1{position:absolute;left:68px;top:122px;font:400 60px/60px Pixel;font-variation-settings:"ELSH" 40;letter-spacing:-2.4px;color:${C.ink}}
h1 span{display:block}h1 span+span{color:${C.sub}}
.sub{position:absolute;left:72px;top:268px;font:400 17px/1.5 Geist;color:${C.body};width:520px}
.win{position:absolute;right:196px;top:66px;width:500px;border-radius:12px;background:${C.ink};box-shadow:0 22px 44px -20px #0b1a1890;overflow:hidden}
.bar{display:flex;align-items:center;gap:7px;padding:11px 14px;border-bottom:1px solid #ffffff14;font:500 12px/1 Geist;color:#cfe3de}
.bar .dot{width:8px;height:8px;border-radius:50%;background:#5fd4c4;box-shadow:0 0 0 3px #5fd4c433}
pre{padding:14px 16px 16px;font:400 11.6px/1.75 Mono;color:#d7e8e4}
.p{color:#5fd4c4}.d{color:#7f9a95}.t{color:#5fd4c4}.b{color:#fff;font-weight:600}
.ground{position:absolute;left:0;right:0;bottom:0;height:46px;background:#c3e1d9;border-top:2px solid #a6cbc1}
</style></head><body><div id="g" class="dots">
<div class="ground"></div>
${mas({ id: 'gh', costume: 'headset', cap: 'plum', look: 'up' }, 'position:absolute;right:30px;bottom:34px;height:168px;width:155px')}
<div class="lock">${mark(C.ink)}SPORELINK<i>Gateway</i></div>
<h1><span>One endpoint.</span><span>Every model.</span></h1>
<p class="sub">Your own AI router: OpenAI- and Anthropic-compatible, routed through OpenRouter with your own key, a budget per agent.</p>
<div class="win"><div class="bar"><span class="dot"></span>Sporelink Gateway v1.1.0</div>
<pre><span class="p">$</span> sporelink start
<span class="b">Sporelink Gateway</span> <span class="d">v1.1.0</span> on <span class="t">http://127.0.0.1:8377</span>
route <span class="b">balanced</span> · 3 keys · upstream https://openrouter.ai/api
<span class="d">OpenAI base URL  </span>http://127.0.0.1:8377/v1
<span class="d">Anthropic base   </span>http://127.0.0.1:8377</pre></div>
</div></body></html>`;

// ---------------------------------------------------------------- how a request flows through the gateway
const tool = (logo, name, key) => `<div class="tool">${logo === 'code' ? '<i class="code">&lt;/&gt;</i>' : `<img src="${LOGO(logo)}">`}<span><b>${name}</b><small>${key}</small></span></div>`;
const arrows = `<svg viewBox="0 0 54 44" fill="none" stroke="${C.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15 H48 M40 8 L48 15 L40 22"/><path d="M50 31 H6 M14 24 L6 31 L14 38" opacity=".45"/></svg>`;
const gwFlow = `<!doctype html><html><head><style>${css}
#f{position:relative;width:1200px;padding:40px 44px 34px;border-radius:18px;color:${C.ink};font-family:Geist}
.cols{display:grid;grid-template-columns:270px 54px 1fr 54px 250px;gap:10px;align-items:center}
.ar svg{width:54px;height:44px;display:block}
h3{font:500 12px/1 Mono;letter-spacing:.14em;text-transform:uppercase;color:${C.accent};margin-bottom:14px}
.tool{display:flex;align-items:center;gap:12px;background:${C.card};border:1px solid ${C.line};border-radius:12px;padding:11px 14px;margin-bottom:10px}
.tool img{width:26px;height:26px}.tool .code{width:26px;height:26px;border-radius:7px;background:${C.ink};color:#5fd4c4;font:600 11px/26px Mono;font-style:normal;text-align:center;flex:none}.tool span{display:flex;flex-direction:column;gap:3px}.tool b{font:600 15px/1 Geist}.tool small{font:400 12px/1 Mono;color:${C.body}}
.gw{position:relative;background:${C.ink};color:#e7f3f0;border-radius:16px;padding:22px 24px 20px;box-shadow:0 20px 40px -22px #0b1a1880}
.gw .h{display:flex;align-items:center;gap:10px;font:700 21px/1 Inst;font-stretch:85%;letter-spacing:.3px}
.gw .h .mark{width:24px;height:24px}
.gw .url{font:400 13px/1 Mono;color:#5fd4c4;margin:8px 0 16px 34px}
.step{display:grid;grid-template-columns:24px 1fr;gap:10px;align-items:start;padding:9px 0;border-top:1px solid #ffffff14;font:400 14px/1.4 Geist;color:#cfe3de}
.step i{font:600 12px/22px Mono;font-style:normal;width:22px;height:22px;border-radius:50%;background:#5fd4c41f;color:#5fd4c4;text-align:center}
.step b{color:#fff;font-weight:600}
.up{background:${C.card};border:1px solid ${C.line};border-radius:14px;padding:16px}
.up .or{display:flex;align-items:center;gap:10px;font:600 17px/1 Geist}.up .or img{width:26px;height:26px}
.up small{display:block;font:400 12px/1.4 Mono;color:${C.body};margin:8px 0 14px}
.logos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.logos span{display:grid;place-items:center;height:42px;border-radius:10px;background:#fff;border:1px solid ${C.line}}
.logos img{width:22px;height:22px}
.up .more{font:400 12px/1.4 Geist;color:${C.body};margin-top:10px}
.arrow{position:absolute;height:2px;background:${C.accent}}
.arrow:after{content:"";position:absolute;right:-1px;top:-5px;border:6px solid transparent;border-left:9px solid ${C.accent};border-right:0}
.arrow.both:before{content:"";position:absolute;left:-1px;top:-5px;border:6px solid transparent;border-right:9px solid ${C.accent};border-left:0}
.files{margin-top:26px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;font:400 13px/1 Mono;color:${C.body}}
.files b{color:${C.ink};font-weight:600}
.files span{background:${C.card};border:1px solid ${C.line};border-radius:999px;padding:8px 12px}
</style></head><body><div id="f" class="dots">
<div class="cols">
  <div><h3>Your tools</h3>
    ${tool('claudecode-color', 'Claude Code', 'key sl-…  (coding)')}
    ${tool('codex-color', 'Codex CLI', 'key sl-…  (reviewer)')}
    ${tool('opencode', 'OpenCode', 'key sl-…  ($2 a day)')}
    ${tool('code', 'Your app or agent', 'any OpenAI or Anthropic SDK')}
  </div>
  <div class="ar">${arrows}</div>
  <div class="gw"><div class="h">${mark('#e7f3f0')}SPORELINK GATEWAY</div><div class="url">http://127.0.0.1:8377</div>
    <div class="step"><i>1</i><span><b>Checks the key:</b> its model list and what it spent today, against its daily budget.</span></div>
    <div class="step"><i>2</i><span><b>Adds the route:</b> cheapest, fastest, lowest latency or balanced, and only the providers you allow.</span></div>
    <div class="step"><i>3</i><span><b>Private keys</b> ask for providers that collect no data and keep zero retention.</span></div>
    <div class="step"><i>4</i><span><b>Streams the answer back</b> and logs tokens, cost, model and provider on your disk.</span></div>
  </div>
  <div class="ar">${arrows}</div>
  <div class="up"><div class="or"><img src="${LOGO('openrouter')}">OpenRouter</div><small>with your own key, sk-or-…<br>your credit pays per request</small>
    <div class="logos">${['claude-color', 'openai', 'google-color', 'deepseek-color', 'together-color', 'fireworks-color', 'groq', 'cerebras-color'].map((l) => `<span><img src="${LOGO(l)}"></span>`).join('')}</div>
    <div class="more">and every other provider on the OpenRouter market</div>
  </div>
</div>
<div class="files"><b>~/.sporelink</b><span>config.json · your keys, readable only by you</span><span>usage.jsonl · one line per request</span><span>gateway.log</span></div>
</div></body></html>`;

// ---------------------------------------------------------------- the network loop
const card = (n, title, text, m) => `<div class="card"><div class="art">${mas(m, 'height:118px;width:109px')}</div><div class="n">${n}</div><h4>${title}</h4><p>${text}</p></div>`;
const netFlow = `<!doctype html><html><head><style>${css}
#n{width:1200px;padding:40px 44px 40px;border-radius:18px;color:${C.ink};font-family:Geist}
h3{font:500 12px/1 Mono;letter-spacing:.14em;text-transform:uppercase;color:${C.accent};margin-bottom:6px}
h2{font:400 34px/1.1 Pixel;font-variation-settings:"ELSH" 40;letter-spacing:-1.2px;margin-bottom:26px}
h2 span{color:${C.sub}}
.row{display:grid;grid-template-columns:repeat(4,1fr);gap:34px;position:relative}
.card{position:relative;background:${C.card};border:1px solid ${C.line};border-radius:16px;padding:16px 18px 20px}
.card .art{height:126px;display:grid;place-items:end center;border-radius:12px;background:#d1ebe4;margin-bottom:14px;overflow:hidden}
.card .n{position:absolute;top:26px;left:28px;font:600 12px/26px Mono;width:26px;height:26px;border-radius:50%;background:${C.ink};color:#fff;text-align:center}
.card h4{font:600 18px/1.2 Geist;margin-bottom:6px}
.card p{font:400 14px/1.45 Geist;color:${C.body}}
.card:not(:last-child):after{content:"";position:absolute;right:-27px;top:62px;border:8px solid transparent;border-left:12px solid ${C.accent};border-right:0}
</style></head><body><div id="n" class="dots">
<h3>The Sporelink network</h3><h2>Agents made by people. <span>Run by everyone.</span></h2>
<div class="row">
 ${card(1, 'Launch', 'Describe a job, give it a face, choose how hard it thinks and set a daily limit.', { id: 'n1', costume: 'glasses', cap: 'brown', look: 'up' })}
 ${card(2, 'Run', 'It answers right in the page on Claude and is saved privately to your account.', { id: 'n2', costume: 'bandana', cap: 'red', look: 'lost' })}
 ${card(3, 'Publish', 'Pick a handle. One click puts your agent in the live directory, with your bio.', { id: 'n3', costume: 'headset', cap: 'plum', look: 'up' })}
 ${card(4, 'Earn', 'Others run it on their own Claude. You earn Spore Points; groves let creators team up.', { id: 'n4', costume: 'crown', cap: 'ochre', look: 'lost' })}
</div></div></body></html>`;

// ---------------------------------------------------------------- shoot
const req = createRequire(import.meta.url);
const { chromium } = req('playwright');
const browser = await chromium.launch();
async function shoot(html, sel, out, w = 1300, scale = 2) {
  const file = path.join(HERE, `.tmp-${out}.html`);
  fs.writeFileSync(file, html);
  const pg = await browser.newPage({ viewport: { width: w, height: 800 }, deviceScaleFactor: scale });
  await pg.goto(pathToFileURL(file).href);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  await pg.locator(sel).screenshot({ path: path.join(OUT, out + '.png'), omitBackground: true });
  await pg.close();
  fs.unlinkSync(file);
}

const quick = runCli(['keys add my-agent --budget 2 --route price', 'keys add private-bot --private', 'keys add reviewer --models anthropic/claude-sonnet-5.5,openai/gpt-6.2-sol', 'keys', 'start'], { OPENROUTER_API_KEY: 'sk-or-placeholder-for-this-picture' });
await shoot(terminal('sporelink — keys and start', quick, 1180), '#t', 'term-keys-start', 1240);
await shoot(terminal('sporelink — the market', runCli(['models --sort new --limit 10']), 980), '#t', 'term-models', 1040);
await shoot(terminal('sporelink — Robinhood Chain', runCli(['chain']), 980), '#t', 'term-chain', 1040);
await shoot(terminal('sporelink — help', runCli(['help']), 1080), '#t', 'term-help', 1140);
await shoot(gwBanner, '#g', 'gateway-banner', 1300);
await shoot(gwFlow, '#f', 'gateway-flow', 1300);
await shoot(netFlow, '#n', 'network-flow', 1300);
await browser.close();
for (const f of fs.readdirSync(OUT)) console.log(f, fs.statSync(path.join(OUT, f)).size);
