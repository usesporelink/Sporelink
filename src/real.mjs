// Real data, captured at build time by tools/fetch-models.mjs and tools/fetch-chain.py.
// Nothing in here is invented: every figure comes from data/models.json or data/chain.json.
import { readFileSync } from 'node:fs';

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const MK = load('models.json');
export const CHAIN = load('chain.json');

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const stamp = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`; };
export const day = (unix) => { const d = new Date(unix * 1000); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };

// ---------- models ----------
export const slugOf = (id) => id.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
const kindOf = (m) => (m.outm.includes('image') ? 'image' : m.outm.includes('audio') ? 'audio' : m.mods.includes('image') ? 'vision' : 'text');
export const MODELS = MK.models
  .map((m) => ({ ...m, kind: kindOf(m), bin: m.bin ?? m.in, bout: m.bout ?? m.out, prov: m.prov || 0, slug: slugOf(m.id) }))
  .sort((a, b) => b.prov - a.prov || b.created - a.created);
export const ORG_OF = Object.fromEntries(MODELS.map((m) => [m.orgName, m.org]));
export const PROVIDERS = MK.providers; // [[name, models served], ...]
export const MARKET = {
  source: 'OpenRouter public API', sourceUrl: 'https://openrouter.ai/models', fetched: MK.fetched, when: stamp(MK.fetched),
  models: MODELS.length, listed: MK.listed, labs: new Set(MODELS.map((m) => m.orgName)).size, providers: PROVIDERS.length,
  open: MODELS.filter((m) => m.open).length, free: MODELS.filter((m) => m.free || (m.in === 0 && m.out === 0)).length,
  tee: MODELS.filter((m) => m.tee).length, cheaper: MODELS.filter((m) => m.bin < m.in || m.bout < m.out).length,
};
const paid = MODELS.filter((m) => m.bout > 0).map((m) => m.bout).sort((a, b) => a - b);
MARKET.medianOut = paid[paid.length >> 1];

// price per 1M tokens: $0.0697, $1.40, $12
export const usd = (v) => (v === 0 ? 'Free' : v < 0.1 ? `$${+v.toPrecision(3)}` : v < 10 ? `$${v.toFixed(2)}` : `$${+v.toFixed(1)}`);
export const ctxFmt = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n || '—'));

// a monogram badge in a hue derived from the lab name, used when a lab has no logo (see src/logos.mjs)
const hue = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
export const mono = (org, size = 22) => `<span class="mono" style="--hue:${hue(org)};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.48)}px" aria-hidden="true">${org.replace(/[^A-Za-z0-9]/g, '').slice(0, 1).toUpperCase() || '·'}</span>`;

// groups for the home page model lanes
const BIG = new Set(['openai', 'anthropic', 'google', 'x-ai', 'meta', 'meta-llama', 'mistralai', 'amazon', 'deepseek', 'qwen', 'z-ai', 'moonshotai', 'minimax']);
const fresh = [...MODELS].sort((a, b) => b.created - a.created);
export const LANES = {
  popular: { label: 'Most served', note: 'models with the most inference providers', items: MODELS.filter((m) => m.prov >= 3).slice(0, 24) },
  newest: { label: 'Newest', note: 'latest releases from major labs', items: fresh.filter((m) => BIG.has(m.org) && m.kind !== 'image').slice(0, 16) },
  open: { label: 'Open weights', note: 'models anyone can serve', items: MODELS.filter((m) => m.open && m.prov >= 2).slice(0, 16) },
  image: { label: 'Image', note: 'models that output images', items: MODELS.filter((m) => m.kind === 'image').slice(0, 12) },
};
export const pick = (ids) => ids.map((id) => MODELS.find((m) => m.id === id)).filter(Boolean);

// models by month of release, last 12 months
export const releases = (() => {
  const end = new Date(MK.fetched); const out = [];
  for (let k = 11; k >= 0; k--) {
    const d = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - k, 1));
    const n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
    out.push({ label: `${MON[d.getUTCMonth()]}`, n: MODELS.filter((m) => m.created * 1000 >= d && m.created * 1000 < n).length });
  }
  return out;
})();

// labs with the most models
export const labsTop = (() => {
  const c = new Map(); MODELS.forEach((m) => c.set(m.orgName, (c.get(m.orgName) || 0) + 1));
  return [...c].sort((a, b) => b[1] - a[1]);
})();

// ---------- chain ----------
const C = CHAIN;
export const CH = {
  source: 'Robinhood Chain public RPC', rpc: 'https://rpc.mainnet.chain.robinhood.com', explorer: 'https://robinhoodchain.blockscout.com',
  fetched: C.fetched, when: stamp(C.fetched), id: C.chainId, block: C.block, blockSec: C.avgBlockSec,
  gwei: C.gasPriceWei / 1e9, tps: C.tps, since: day(C.genesisTime), hours: C.hours || [], recent: C.recent,
  usdg: C.usdg, usdgUrl: `https://robinhoodchain.blockscout.com/token/${C.usdg.address}`,
};
// SPORE, the Sporelink token on Robinhood Chain (name, symbol and supply read from the contract by tools/fetch-chain.py)
export const SPORE_ADDR = '0xe09b7b82015551f961ad2ea0100409d5e30de3ee';
export const SPORE = { name: 'Sporelink', symbol: 'SPORE', decimals: 18, ...(C.spore || {}), address: SPORE_ADDR, url: `https://robinhoodchain.blockscout.com/token/${SPORE_ADDR}` };
export const big = (n) => (n >= 1e9 ? `${+(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : Math.round(n).toLocaleString('en-US'));

// one-line source note used under every real figure
export const sourceNote = (what = 'both') => {
  const m = `Model data: <a class="link" href="${MARKET.sourceUrl}" target="_blank" rel="noopener">${MARKET.source}</a>, ${MARKET.when}`;
  const c = `Chain data: ${CH.source}, ${CH.when}`;
  return what === 'models' ? m : what === 'chain' ? c : `${m}. ${c}`;
};

// compact copies for page scripts (the browser cannot fetch other sites from an artifact page)
export const modelsForClient = () => MODELS.map((m) => ({ i: m.id, n: m.name, o: m.orgName, k: m.kind, a: m.in, b: m.out, c: m.bin, d: m.bout, p: m.prov, x: m.ctx, u: m.up ?? null, w: m.open ? 1 : 0, f: m.free || (m.in === 0 && m.out === 0) ? 1 : 0, t: m.tee ? 1 : 0, r: m.created, s: m.slug }));
export const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
