// Refresh data/models.json from OpenRouter's public API (no key needed).
//   node tools/fetch-models.mjs
// Lists every model, then asks each base model's endpoint list for the real
// number of providers serving it, the cheapest provider price and uptime.
import { writeFileSync } from 'node:fs';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

const API = 'https://openrouter.ai/api/v1';
// curl follows the environment's proxy settings, which Node's fetch does not
const get = (path) => JSON.parse(execFileSync('curl', ['-sS', '-m', '40', '--retry', '3', `${API}${path}`], { maxBuffer: 64 << 20 }).toString());
const getAsync = async (path) => JSON.parse((await run('curl', ['-sS', '-m', '40', '--retry', '3', `${API}${path}`], { maxBuffer: 64 << 20 })).stdout);
const perM = (v) => (v == null || v === '' ? null : Math.round(parseFloat(v) * 1e6 * 1e6) / 1e6);

const raw = get('/models').data;
const variants = new Map();
for (const m of raw) {
  const [base, tag] = m.id.replace(/^~/, '').split(':');
  if (!tag) continue;
  if (!variants.has(base)) variants.set(base, new Set());
  variants.get(base).add(tag);
}
// skip variants (:free, :tee, ~aliases) and routers priced per call (-1)
const base = raw.filter((m) => !m.id.includes(':') && !m.id.startsWith('~') && parseFloat(m.pricing?.prompt) >= 0 && parseFloat(m.pricing?.completion) >= 0);
const provAll = new Map();

function info(m) {
  const [orgName, ...rest] = m.name.split(': ');
  const name = rest.length ? rest.join(': ') : m.name;
  const v = variants.get(m.id) || new Set();
  return {
    id: m.id, name, org: m.id.split('/')[0], orgName: rest.length ? orgName : m.id.split('/')[0],
    ctx: m.context_length || 0, in: perM(m.pricing?.prompt) ?? 0, out: perM(m.pricing?.completion) ?? 0,
    mods: m.architecture?.input_modalities || [], outm: m.architecture?.output_modalities || [],
    created: m.created, open: !!(m.is_open_weight ?? m.hugging_face_id), free: v.has('free'), tee: v.has('tee'),
  };
}

const out = base.map(info);
let i = 0, done = 0;
async function worker() {
  while (i < out.length) {
    const m = out[i++];
    try {
      const eps = (await getAsync(`/models/${m.id}/endpoints`)).data.endpoints || [];
      const live = eps.filter((e) => e.status === 0 || e.status == null);
      const use = live.length ? live : eps;
      m.prov = new Set(use.map((e) => e.provider_name)).size;
      use.forEach((e) => provAll.set(e.provider_name, (provAll.get(e.provider_name) || 0) + 1));
      const ins = use.map((e) => perM(e.pricing?.prompt)).filter((x) => x != null && x >= 0);
      const outs = use.map((e) => perM(e.pricing?.completion)).filter((x) => x != null && x >= 0);
      if (ins.length) m.bin = Math.min(...ins);
      if (outs.length) m.bout = Math.min(...outs);
      const ups = use.map((e) => e.uptime_last_1d).filter((x) => typeof x === 'number');
      if (ups.length) m.up = Math.round((ups.reduce((a, b) => a + b, 0) / ups.length) * 10) / 10;
    } catch (e) { m.prov = m.prov || 0; }
    if (++done % 40 === 0) process.stderr.write(`${done}/${out.length}\n`);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

const snap = { source: 'OpenRouter public models API (openrouter.ai/api/v1/models and /endpoints)', fetched: new Date().toISOString().slice(0, 16) + 'Z', listed: raw.length, providers: [...provAll].sort((a, b) => b[1] - a[1]), models: out };
writeFileSync(new URL('../data/models.json', import.meta.url), JSON.stringify(snap));
console.log(`saved ${out.length} base models (${raw.length} listed incl. variants), ${out.filter((m) => m.prov).length} with provider data`);
