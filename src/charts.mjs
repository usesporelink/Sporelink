// Small, dependency-free charts rendered at build time as HTML.
// One series each: one hue (the accent), no legend, hover tips via [data-tip], a table view.
import { esc } from './ui.mjs';

const nice = (max) => {
  if (max <= 0) return { step: 1, top: 1 };
  const raw = max / 3, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  return { step, top: Math.ceil(max / step) * step };
};
export const compact = (v) => (v >= 1e9 ? `${+(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${+(v / 1e3).toFixed(1)}K` : (+v.toFixed(2)).toLocaleString('en-US'));

const tableView = (caption, head, rows) => `<details class="tview"><summary>Show as table</summary><div class="scroll"><table class="table"><caption class="sr">${esc(caption)}</caption><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;

// columns: data = [{ x: 'Dec', v: 41, tip: 'Dec 2026: 41 models' }]
export function columns(data, { label, unit = '', height = 200, axis = compact, xEvery = 0, head = ['Period', 'Value'], cell = (d) => [d.x, String(d.v)] } = {}) {
  const max = Math.max(...data.map((d) => d.v));
  const { step, top } = nice(max);
  const ticks = []; for (let t = 0; t <= top + 1e-9; t += step) ticks.push(t);
  const every = xEvery || Math.max(1, Math.ceil(data.length / 6));
  return `<figure class="cchart" data-chart role="img" aria-label="${esc(label)}">
  <div class="cc-plot" style="height:${height}px">
    <div class="cc-grid">${ticks.map((t) => `<span style="bottom:${(t / top) * 100}%"><em>${esc(axis(t))}${t === top && unit ? esc(unit) : ''}</em></span>`).join('')}</div>
    <div class="cc-bars">${data.map((d) => `<div class="cc-col" tabindex="0" data-tip="${esc(d.tip || `${d.x}: ${d.v}`)}"><i style="height:${Math.max(0.6, (d.v / top) * 100).toFixed(2)}%"></i></div>`).join('')}</div>
  </div>
  <div class="cc-x">${data.map((d, i) => `<span>${i % every === 0 || i === data.length - 1 ? esc(d.x) : ''}</span>`).join('')}</div>
</figure>${tableView(label, head, data.map(cell))}`;
}

// horizontal bars: rows = [{ k: 'DeepInfra', v: 135, tip }]
export function hbars(rows, { label, fmt = (v) => compact(v), head = ['Name', 'Value'] } = {}) {
  const max = Math.max(...rows.map((r) => r.v));
  return `<div class="hbars" role="img" aria-label="${esc(label)}">${rows.map((r) => `<div tabindex="0" data-tip="${esc(r.tip || `${r.k}: ${fmt(r.v)}`)}"><span class="hb-k">${r.icon || ''}<span>${esc(r.k)}</span></span><i data-w="${((r.v / max) * 100).toFixed(1)}%"></i><span>${esc(fmt(r.v))}</span></div>`).join('')}</div>${tableView(label, head, rows.map((r) => [r.k, fmt(r.v)]))}`;
}

// stat tiles
export const tiles = (list) => `<div class="kpis">${list.map(([label, value, note, live]) => `<div class="kpi" data-rv><small>${esc(label)}</small><b${live ? ` data-live="${live}"` : ''}>${esc(value)}</b>${note ? `<em>${note}</em>` : ''}</div>`).join('')}</div>`;
