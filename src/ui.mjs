// Layout and shared components. Every href passed around is site-root relative
// ("network.html", "docs/quickstart.html"); `u()` turns it into a page-relative link.
import { BRAND, NAV, FOOTER, LABS, X_HANDLE, X_URL, GH_URL, SITE_URL, NOINDEX } from './data.mjs';
import { LANES, MARKET, CH, ORG_OF, labsTop, mono, usd, ctxFmt, pick, sourceNote, SPORE } from './real.mjs';
import { labLogo, provLogo, toolLogo } from './logos.mjs';
import { markSVG } from './art.mjs';

let DEPTH = 0;
export const setDepth = (d) => { DEPTH = d; };
export const u = (href) => (/^(https?:|mailto:|#)/.test(href) ? href : '../'.repeat(DEPTH) + href);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Text that differs on usesporelink.com, where the chat and agents run through the visitor's OpenRouter account
// instead of Claude: ai.js swaps in the second text there (plain text only).
export const alt = (inClaude, onWeb) => `<span data-public="${esc(onWeb)}">${inClaude}</span>`;

export const I = {
  x: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',
  gh: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2"/></svg>',
  tg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path fill="var(--bg)" d="m6.4 11.6 9.6-3.8c.5-.2.9.1.7.8l-1.6 7.7c-.1.6-.5.7-1 .4l-2.6-1.9-1.3 1.2c-.1.1-.3.3-.6.3l.2-2.7 4.8-4.4c.2-.2 0-.3-.3-.1l-6 3.8-2.6-.8c-.6-.2-.6-.6.1-.9z"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg>',
  ne: '<svg viewBox="0 0 24 24" class="i-ne"><path fill="none" stroke="currentColor" stroke-width="2" d="M7 17 17 7M8 7h9v9"/></svg>',
  right: '<svg viewBox="0 0 24 24" class="i-r"><path fill="none" stroke="currentColor" stroke-width="2" d="M4 12h15M13 6l6 6-6 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24" class="i-c"><path fill="none" stroke="currentColor" stroke-width="2" d="m6 9 6 6 6-6"/></svg>',
  chevr: '<svg viewBox="0 0 24 24" class="i-cr"><path fill="none" stroke="currentColor" stroke-width="2" d="m9 6 6 6-6 6"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></g></svg>',
  check: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="m5 12 5 5 9-10"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="1.8" d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" d="m6 6 12 12M18 6 6 18"/></svg>',
  apple: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.3 0 1.7-.8 3.3-.8 1.5 0 2 .8 3.3.8 1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.3zM14 5.3c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>',
  win: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 5.5 10.5 4.5v7H3zm0 13 7.5 1V12.5H3zm8.5 1.2L21 21v-8.5h-9.5zm0-15.4v7.2H21V3z"/></svg>',
  linux: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c-2.2 0-3.4 1.8-3.4 4.4 0 1.4-.2 2.3-1.2 3.6C6 11.7 5 13.8 5.5 15.9c-.6.4-1.3 1-1.3 1.8 0 1.2 1.6 1.4 2.2 2.3.6.9 1.3 2 2.6 2 1 0 1.6-.5 2.1-.7h1.8c.5.2 1.1.7 2.1.7 1.3 0 2-1.1 2.6-2 .6-.9 2.2-1.1 2.2-2.3 0-.8-.7-1.4-1.3-1.8.5-2.1-.5-4.2-1.9-5.9-1-1.3-1.2-2.2-1.2-3.6C15.4 3.8 14.2 2 12 2zm-1.5 4.2c.4 0 .7.5.7 1.1s-.3 1-.7 1-.7-.4-.7-1 .3-1.1.7-1.1zm3 0c.4 0 .7.5.7 1.1s-.3 1-.7 1-.7-.4-.7-1 .3-1.1.7-1.1zM12 9.2c.9 0 2.2.6 2.2 1s-1.3 1.2-2.2 1.2-2.2-.8-2.2-1.2 1.3-1 2.2-1z"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></g></svg>',
  route: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2.4"><path d="M5 19c0-6 14-4 14-10"/></g><circle cx="5" cy="19" r="2" fill="currentColor"/><path d="M16 4h4v4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  user: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6z"/></g></svg>',
  chart: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 16v-4M12 16V8M16 16v-6"/></g></svg>',
  plug: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/></g></svg>',
  grid: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="10.5" width="6" height="6" rx="1"/><rect x="10.5" y="10.5" width="6" height="6" rx="1"/><rect x="3.5" y="17.5" width="6" height="3" rx="1"/><circle cx="17.5" cy="6" r="3"/></g></svg>',
  shield: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path fill="none" stroke="currentColor" stroke-width="1.5" d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M4 5h16v11H9l-5 4z"/><path stroke="currentColor" stroke-width="1.5" d="M8 9h8M8 12h5"/></svg>',
  laptop: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19"/></g></svg>',
  server: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01"/></g></svg>',
  coin: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/></g></svg>',
  search: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></g></svg>',
  plus: '<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="1.6" d="M12 5v14M5 12h14"/></svg>',
  prov: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 5h16l-6 7v6l-4 2v-8z" opacity=".85"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>',
};

export const glyph = (lab, size = 22) => lab && LABS[lab] ? `<svg class="glyph" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${LABS[lab].svg}</svg>` : `<span class="glyph glyph-t">$</span>`;
export const ext = (on) => (on ? ` ${I.ne}` : '');
export const btn = (label, href, kind = 'fill', extra = '') => `<a class="btn btn-${kind}" href="${u(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''} ${extra}>${label}</a>`;

// section title: dark first line, muted second line (pixel font)
export const title = (a, b, tag = 'h2', cls = '') => `<${tag} class="title ${cls}"><span>${a}</span>${b ? `<span class="sub">${b}</span>` : ''}</${tag}>`;
export const eyebrow = (t, href) => href ? `<a class="eyebrow" href="${u(href)}">${t} <span>›</span></a>` : `<p class="eyebrow">${t} <span>›</span></p>`;

// ---------- mascot sprite (inline <use>) ----------
export const mini = (v = 0) => `<img class="mini" src="${u(`assets/art/mini-${v % 6}.svg`)}" alt="" loading="lazy">`;

// real brand logo when there is one (src/logos.mjs), otherwise the monogram badge
const logoImg = (file, size) => `<span class="mono logo" style="width:${size}px;height:${size}px" aria-hidden="true"><img src="${u(`assets/logos/${file}.svg`)}" alt="" width="${size}" height="${size}" loading="lazy" decoding="async"></span>`;
export const badge = (orgName, size = 22) => { const f = labLogo(ORG_OF[orgName]); return f ? logoImg(f, size) : mono(orgName, size); };
export const provBadge = (name, size = 20) => { const f = provLogo(name); return f ? logoImg(f, size) : mono(name, size); };
export const toolBadge = (slug, size = 28) => { const f = toolLogo(slug); return f ? logoImg(f, size) : mono(slug, size); };
export const logoMap = () => Object.fromEntries(Object.keys(ORG_OF).map((o) => [o, labLogo(ORG_OF[o])]).filter(([, f]) => f));

// the labs behind the priced models, with their logos and model counts
export function labRow(n = 10) {
  const labs = labsTop.filter(([o]) => labLogo(ORG_OF[o])).slice(0, n);
  return `<div class="rail labrow" data-rv><p class="labrow-h">${MARKET.models} models priced from ${MARKET.labs} labs, including</p><ul>${labs.map(([o, c]) => `<li><a href="${u('prices.html')}" title="${esc(`${o}: ${c} models priced`)}">${badge(o, 30)}<span>${esc(o)}</span><b>${c}</b></a></li>`).join('')}</ul><p class="srcnote">Logos are trademarks of their owners, shown only to identify their models. No endorsement implied.</p></div>`;
}

export function modelCard(m, i) {
  const now = Date.parse(MARKET.fetched) / 1000;
  const tag = m.in === 0 && m.out === 0 ? 'Free' : now - m.created < 30 * 86400 ? 'New' : m.open ? 'Open' : m.tee ? 'TEE' : '';
  return `<a class="mcard" href="${u('prices.html')}#${m.slug}" title="${esc(`${m.orgName}: ${m.name}`)}">
    <span class="mc-top">${badge(m.orgName, 24)}${tag ? `<b class="disc">${tag}</b>` : ''}</span>
    <span class="mc-org">${esc(m.orgName)}</span>
    <span class="mc-name">${esc(m.name)}</span>
    <span class="mc-row"><span class="mc-price">${usd(m.bin)}<i> in</i> · ${usd(m.bout)}<i> out</i></span></span>
    <span class="mc-row mc-sub"><span>${ctxFmt(m.ctx)} ctx</span>${m.prov ? `<span class="mc-prov">${I.prov}${m.prov}</span>` : ''}</span>
    ${mini(i)}
  </a>`;
}

export function marquee(lane, rows = 2) {
  const items = LANES[lane].items;
  const half = Math.ceil(items.length / rows);
  let out = '';
  for (let r = 0; r < rows; r++) {
    const slice = rows === 1 ? items : items.slice(r * half, r * half + half);
    const cards = slice.map((m, i) => modelCard(m, i + r * 3)).join('');
    out += `<div class="lane${r % 2 ? ' rev' : ''}" style="--duration:${90 + r * 25}s"><div class="lane-in">${cards}${cards.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ')}</div></div>`;
  }
  return out;
}

export function modelsSection({ heading = true, note = '' } = {}) {
  const tabs = Object.keys(LANES);
  return `<section class="models rail-full" data-tabs>
    ${heading ? `<div class="rail models-head">${title(`${MARKET.models} models.`, 'Real market prices.')}${note}</div>` : ''}
    <div class="rail"><div class="mtabs" role="tablist">${tabs.map((t, i) => `<button role="tab" aria-selected="${i === 0}" data-tab="${t}">${LANES[t].label}</button>`).join('')}<span class="mtabs-bar"></span></div></div>
    ${tabs.map((t, i) => `<div class="mpanel" data-panel="${t}"${i ? ' hidden' : ''}>${marquee(t, t === 'popular' ? 2 : 1)}</div>`).join('')}
    <div class="rail models-foot"><a class="link" href="${u('prices.html')}">Compare all ${MARKET.models} models ${I.right}</a><p class="srcnote">Cheapest provider price per 1M tokens, in and out, and the number of providers serving each model. ${sourceNote('models')}.</p></div>
  </section>`;
}

export const REAL_STATS = [
  { label: 'AI models priced', value: MARKET.models, fmt: 'int', live: 'market.models:int' },
  { label: 'Inference providers', value: MARKET.providers, fmt: 'int', live: 'market.providers:int' },
  { label: 'USDC on Base', value: CH.usdc.totalSupply, fmt: 'usdB', live: 'usdc.supply:usdBig' },
  { label: 'USDC transfers, last hour', value: CH.usdc.hour.transfers, fmt: 'int', live: 'usdc.transfers:int' },
];
export function statsBand(list = REAL_STATS, note = `<span data-live-src>${sourceNote()}.</span>`) {
  return `<div class="band rail${list.length === 3 ? ' c3' : ''}" data-tally>${list.map((s) => `<div class="fig"><p>${s.label}</p><span class="val" data-v="${s.value}" data-f="${s.fmt}"${s.live ? ` data-live="${s.live}"` : ''}>${fmtStat(s.value, s.fmt)}</span></div>`).join('')}${note ? `<p class="srcnote band-note">${note}</p>` : ''}</div>`;
}
export function fmtStat(v, f) {
  if (f === 'T') return v.toFixed(1) + 'T';
  if (f === 'plus') return Math.round(v) + '+';
  if (f === 'usdK') return '$' + (v / 1000).toFixed(1) + 'K';
  if (f === 'M') return (v / 1e6).toFixed(1) + 'M';
  if (f === 'usdM') return '$' + (v / 1e6).toFixed(1) + 'M';
  if (f === 'usdB') return '$' + +(v / 1e9).toFixed(2) + 'B';
  return Math.round(v).toLocaleString('en-US');
}

export function faq(items, opts = {}) {
  return `<section class="faq rail sec">
    <div class="faq-l">${title('Frequently asked', 'questions.')}</div>
    <div class="faq-r">${items.map(([q, a], i) => `<details class="qa"${i === 0 && opts.open !== false ? ' open' : ''}><summary>${q}<span class="pm"></span></summary><div class="ans"><p>${a.replace(/href="(?!https?:|#)([^"]+)"/g, (m, h) => `href="${u(h)}"`)}</p></div></details>`).join('')}</div>
  </section>`;
}

export const code = (lines, { label = 'Terminal', copy = true } = {}) => {
  const raw = Array.isArray(lines) ? lines : [lines];
  const html = raw.map((l) => l.startsWith('#') ? `<span class="cm">${esc(l)}</span>` : l.startsWith('$ ') ? `<span class="pr">$</span> ${esc(l.slice(2))}` : esc(l)).join('\n');
  const plain = raw.filter((l) => !l.startsWith('#')).map((l) => l.replace(/^\$ /, '')).join('\n');
  return `<div class="code"><div class="code-h"><span>${esc(label)}</span>${copy ? `<button class="copy" data-copy="${esc(plain)}" aria-label="Copy">${I.copy}<span>Copy</span></button>` : ''}</div><pre><code>${html}</code></pre></div>`;
};

export const cmdline = (cmd) => `<div class="cmdline"><span class="pr">$</span><code>${esc(cmd)}</code><button class="copy" data-copy="${esc(cmd)}" aria-label="Copy command">${I.copy}</button></div>`;

export const terminal = (lines, head = `Connected Localhost:8377`) => `<div class="term" data-rv><div class="term-h"><span class="dotg"></span>${head}<span class="term-t">ONE ENDPOINT · EVERY TOOL</span></div><pre>${lines.map((l) => l.startsWith('#') ? `<span class="cm">${esc(l)}</span>` : l.startsWith('$ ') ? `<span class="pr">$</span> ${esc(l.slice(2))}` : esc(l)).join('\n')}</pre><button class="copy term-copy" data-copy="${esc(lines.filter((l) => l.startsWith('$ ')).map((l) => l.slice(2)).join('\n'))}" aria-label="Copy commands">${I.copy}</button></div>`;

export function cta() {
  return `<section class="cta-wrap rail"><div class="cta"><canvas class="dots-canvas" data-dots="cta"></canvas><div class="cta-in">
    <h2 class="title"><span>Launch an agent,</span> <span class="sub">right now.</span></h2>
    <p>Build it in a minute, run it ${alt('on Claude', 'with Claude or a free model')}, publish it to the network. Or run your own AI router with the ${BRAND} Gateway.</p>
    <div class="row-c"><a class="btn btn-fill" href="${u('launch.html')}#launcher">Launch an agent</a><a class="link" href="${u('gateway.html')}#download">Download the gateway ${I.right}</a></div>
  </div></div></section>`;
}

export const fineprint = (t = `${sourceNote()}.`) => `<p class="fine srcnote">${t}</p>`;

// ---------- header / footer ----------
export function logo(cls = '') {
  return `<a class="brand ${cls}" href="${u('index.html')}" aria-label="${BRAND} home"><span class="logo">${markSVG()}</span><span class="word">SPORELINK</span></a>`;
}

function navItems() {
  return NAV.map((n) => n.menu
    ? `<div class="dd"><button class="nl dd-btn" aria-expanded="false">${n.label}${I.chev}</button><div class="dd-menu">${n.menu.map((m) => `<a href="${u(m.href)}"><b>${m.label}</b><span>${m.sub}</span></a>`).join('')}</div></div>`
    : `<a class="nl" href="${u(n.href)}">${n.label}${ext(n.ext)}${n.badge ? `<span class="nbadge">${n.badge}</span>` : ''}</a>`).join('');
}
const socials = () => `<a class="ico" href="${X_URL}" target="_blank" rel="noopener" aria-label="${BRAND} on X (@${X_HANDLE})" title="@${X_HANDLE} on X">${I.x}</a><a class="ico" href="${GH_URL}" target="_blank" rel="noopener" aria-label="${BRAND} on GitHub" title="${BRAND} on GitHub: the website and the gateway are open source">${I.gh}</a>`;

export function header() {
  return `<header class="nav" data-nav>
  ${logo()}
  <nav class="nav-links" aria-label="Main">${navItems()}</nav>
  <div class="nav-r">
    <a class="online" href="${u('network.html')}#online" data-online hidden title="People with this site open right now"><i></i><span data-online-n>1</span> online</a>
    <span class="soc">${socials()}</span>
    <button class="ico theme-btn" data-theme-toggle aria-label="Toggle dark mode"><span class="t-moon">${I.moon}</span><span class="t-sun">${I.sun}</span></button>
    <button class="btn btn-ghost btn-sm nav-wallet" type="button" data-wallet hidden aria-haspopup="dialog" aria-expanded="false"><i class="wdot"></i><span data-wallet-label>Connect<span class="wl-x"> wallet</span></span></button>
    <a class="btn btn-fill btn-sm nav-cta" href="${u('launch.html')}#launcher">Launch agent</a>
    <button class="ico burger" data-sheet-open aria-label="Open menu" aria-expanded="false">${I.menu}</button>
  </div>
</header>
<div class="sheet" data-sheet hidden>
  <div class="sheet-top">${logo()}<span class="soc">${socials()}</span><button class="ico theme-btn" data-theme-toggle aria-label="Toggle dark mode"><span class="t-moon">${I.moon}</span><span class="t-sun">${I.sun}</span></button><button class="ico" data-sheet-close aria-label="Close menu">${I.close}</button></div>
  <nav class="sheet-nav">${NAV.map((n) => n.menu ? `<div class="row"><span class="sheet-h">${n.label}</span>${n.menu.map((m) => `<a class="sub-row" href="${u(m.href)}"><b>${m.label}</b><span>${m.sub}</span></a>`).join('')}</div>` : `<a class="row" href="${u(n.href)}">${n.label}${ext(n.ext)}${n.badge ? `<span class="nbadge">${n.badge}</span>` : ''}</a>`).join('')}</nav>
  <div class="sheet-actions"><a class="btn btn-fill btn-lg" href="${u('launch.html')}#launcher">Launch an agent ${I.right}</a><a class="btn btn-ghost btn-lg" href="${u('gateway.html')}#download">Download the gateway</a><button class="btn btn-ghost btn-lg nav-wallet" type="button" data-wallet hidden aria-haspopup="dialog" aria-expanded="false"><i class="wdot"></i><span data-wallet-label>Connect<span class="wl-x"> wallet</span></span></button></div>
</div>`;
}

// SPORE contract address with copy and explorer buttons (or "coming soon" if SPORE_ADDR is ever empty)
export const caPill = (cls = '') => !SPORE.address ? `<div class="ca ca-soon ${cls}"><span class="ca-k">$${SPORE.symbol}</span><span class="ca-l">CA</span><span class="ca-a">Coming soon on Base</span></div>` : `<div class="ca ${cls}"><span class="ca-k">$${SPORE.symbol}</span><span class="ca-l">CA</span><code class="ca-a" title="${SPORE.address}"><span class="ca-full">${SPORE.address}</span><span class="ca-short">${SPORE.address.slice(0, 8)}…${SPORE.address.slice(-6)}</span></code><button class="copy ca-c" type="button" data-copy="${SPORE.address}" aria-label="Copy the ${SPORE.symbol} contract address">${I.copy}</button><a class="ca-x" href="${SPORE.url}" target="_blank" rel="noopener" aria-label="${SPORE.symbol} on Basescan">${I.ne}</a></div>`;

export function footer() {
  return `<footer class="foot">
  <div class="rail foot-grid">
    <div class="foot-brand">${logo()}<p>The open intelligence network.</p></div>
    ${FOOTER.map((c) => `<div class="foot-col"><h4>${c.title}</h4>${c.links.map(([l, h, e]) => `<a href="${u(h)}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${l}${ext(e)}</a>`).join('')}</div>`).join('')}
  </div>
  <div class="rail foot-ca"><span>Built on Base</span>${caPill('ca-sm')}</div>
  <div class="rail foot-bar"><span>© 2026 ${BRAND}</span><span class="foot-r">${socials()}<span class="seg" role="group" aria-label="Theme"><button data-set-theme="light" aria-label="Light theme">${I.sun}</button><button data-set-theme="dark" aria-label="Dark theme">${I.moon}</button></span></span></div>
  <div class="foot-art" aria-hidden="true"><img class="day" src="${u('assets/art/valley-day.svg')}" alt="" loading="lazy"><img class="night" src="${u('assets/art/valley-night.svg')}" alt="" loading="lazy"><img class="foot-m m1" src="${u('assets/art/m-bandana.svg')}" alt=""><img class="foot-m m2" src="${u('assets/art/m-sleepy.svg')}" alt=""><img class="foot-m m3" src="${u('assets/art/m-ochre.svg')}" alt=""></div>
</footer>`;
}

export function versionsDialog() {
  const opts = [['features', 'New features on the site'], ['gateway', 'Gateway releases'], ['network', 'Network news and Spore Points']];
  return `<dialog class="dlg" data-wl-dlg aria-labelledby="wl-title">
  <div class="dlg-in">
    <div class="dlg-h"><h3 id="wl-title">Get ${BRAND} updates</h3><button class="ico" type="button" data-wl-close aria-label="Close">${I.close}</button></div>
    <p class="muted">An occasional email when something new ships. Pick what you want to hear about.</p>
    <form class="form wl-form" data-wl-form novalidate>
      <fieldset class="wl-opts"><legend>Tell me about</legend>${opts.map(([k, n]) => `<label><input type="checkbox" name="lists" value="${k}"> ${n}</label>`).join('')}</fieldset>
      <label>Email<input type="email" name="email" required maxlength="200" autocomplete="email" placeholder="you@example.com"></label>
      <button class="btn btn-fill" type="submit">Subscribe</button>
      <p class="fine">Saved with your Claude account ID in ${BRAND}’s database. Only the ${BRAND} team can read it, it is used only for these emails, and you can delete it here at any time.</p>
    </form>
    <div data-wl-done hidden><div class="ok-box">${I.check}<div><b>You are subscribed.</b><p class="muted">We will write to <span data-wl-email></span> about: <span data-wl-list></span>.</p></div></div>
      <div class="btns"><button class="btn btn-ghost" type="button" data-wl-edit>Change</button><button class="link" type="button" data-wl-leave>Unsubscribe and delete my email</button></div></div>
    <p class="lx-err" role="alert" data-wl-err hidden></p>
  </div>
</dialog>
<div class="toast" data-toast role="status" aria-live="polite"></div>`;
}

export function page({ title: t, desc, body, depth = 0, bodyClass = '', banner = true, bare = false, path = '' }) {
  setDepth(depth);
  const full = t ? `${t} | ${BRAND}` : `${BRAND} | The open intelligence network`;
  const rendered = typeof body === 'function' ? body() : body;
  const description = desc || `${BRAND} is the open intelligence network: launch an AI agent, publish it, and let anyone run it.`;
  const url = SITE_URL + (path === 'index.html' ? '' : path);
  setDepth(depth);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>${path === 'index.html' ? `\n<link rel="artifact-thumbnail" href="thumb.png">` : ''}
<script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>
<meta name="claude:search" content="${esc(`${BRAND} is an open intelligence network built on Base. Live on the site: a Claude chat, an agent launcher, a shared network where people publish AI agents and run each other’s agents on their own Claude, Spore Points for creators (no cash value), Groves (teams of creators), a live count of who is online, real prices for every AI model on the market, and live Base and USDC figures. The Sporelink Gateway is a free, open-source local AI router (one Node.js file) that runs an OpenAI- and Anthropic-compatible endpoint on port 8377 and routes through OpenRouter with the user's own key. Illustrated with a watercolour mushroom forest and a round mushroom mascot.`)}">
<meta name="description" content="${esc(description)}">
${NOINDEX.includes(path) ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}thumb.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${BRAND}: the open intelligence network. A watercolour mushroom forest with the mascot and the agent launcher.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@${X_HANDLE}">
<meta name="twitter:image" content="${SITE_URL}thumb.png">
<meta name="theme-color" content="#d9efea" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c1a18" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${u('assets/art/favicon.svg')}">
<link rel="apple-touch-icon" href="${u('assets/brand/apple-touch-icon.png')}">
<meta name="apple-mobile-web-app-title" content="${BRAND}">
<script>/* usesporelink.com installs as an app from the browser: the manifest, and the install prompt kept for the Install app button */if(/(^|\.)usesporelink\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)){var sl_m=document.createElement('link');sl_m.rel='manifest';sl_m.href='/manifest.webmanifest';document.head.appendChild(sl_m);addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.slInstall=e;document.dispatchEvent(new Event('sl-install'));});}</script>
<link rel="preload" href="${u('assets/fonts/geist-pixel.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('assets/css/site.css')}">
<script>try{var t=localStorage.getItem('sl-theme');if(t)document.documentElement.dataset.theme=t;else if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.dataset.mode='dark';}catch(e){}document.documentElement.classList.add('js');</script>
</head>
<body class="${bodyClass}" data-root="${'../'.repeat(depth)}" data-path="${path}">
<a class="skip" href="#main">Skip to main content</a>
${bare ? '' : header()}
<main id="main">
${rendered}
</main>
${bare ? '' : footer()}
${versionsDialog()}
<script src="${u('assets/js/site.js')}" defer></script>
<script src="${u('assets/js/ai.js')}" defer></script>
<script src="${u('assets/js/sbnet.js')}" defer></script>
<script src="${u('assets/js/live.js')}" defer></script>
<script src="${u('assets/js/net.js')}" defer></script>
<script src="${u('assets/js/wallet.js')}" defer></script>
</body>
</html>`;
}

// ---------- page building blocks ----------
export function phero({ eb, ebHref, a, b, lead, btns = '', art, side = '', solo = false, note = '' }) {
  return `<section class="rail phero${solo ? ' solo' : ''}">
    <div class="phero-t">${eb ? eyebrow(eb, ebHref) : ''}${title(a, b, 'h1')}${lead ? `<p class="lead">${lead}</p>` : ''}${btns ? `<div class="btns">${btns}</div>` : ''}${note ? `<p class="fine">${note}</p>` : ''}</div>
    ${solo ? '' : `<div class="phero-v"><img class="wash" src="${u('assets/art/' + art)}" alt="">${side}</div>`}
  </section>`;
}
export const sec = (inner, cls = '') => `<section class="rail sec ${cls}">${inner}</section>`;
export const head = (eb, a, b, lead, href) => `${eb ? eyebrow(eb, href) : ''}${title(a, b)}${lead ? `<p class="lead">${lead}</p>` : ''}`;
export const cardx = ({ t, p, href, go, ic, meta, cat, ext: e }) => `<${href ? `a href="${u(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}` : 'div'} class="cardx"${cat ? ` data-cat="${cat}"` : ''}>${ic ? `<span class="ic">${I[ic] || ic}</span>` : ''}${meta ? `<span class="meta">${meta}</span>` : ''}<h3>${t}</h3>${p ? `<p>${p}</p>` : ''}${go ? `<span class="go">${go} ${e ? I.ne : I.right}</span>` : ''}</${href ? 'a' : 'div'}>`;
export function priceStrip(ids = ['deepseek/deepseek-v4.1-flash', 'z-ai/glm-5.3', 'moonshotai/kimi-k3.1-pro', 'anthropic/claude-sonnet-5.5']) {
  return `<div class="strip">${pick(ids).map((m, i) => modelCard(m, i)).join('')}</div><p class="srcnote">${sourceNote('models')}.</p>`;
}
export const pointsRow = (items) => `<div class="points">${items.map(([b, t]) => `<div data-rv><b>${b}</b> ${t}</div>`).join('')}</div>`;
export const checks = (items) => `<ul class="checks">${items.map((t) => `<li>${I.check}<span>${t}</span></li>`).join('')}</ul>`;
export const mascotImg = (name, style = '') => `<img src="${u(`assets/art/m-${name}.svg`)}" alt="" style="position:absolute;${style}">`;
