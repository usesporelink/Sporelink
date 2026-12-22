// Live prices and SporeStats: built from real snapshots (src/real.mjs), never invented.
import { I, u, esc, title, eyebrow, sec, cta, btn, badge, provBadge, logoMap } from '../ui.mjs';
import { MODELS, MARKET, PROVIDERS, CH, SPORE, releases, labsTop, usd, ctxFmt, mono, big, day, sourceNote, modelsForClient, json } from '../real.mjs';
import { columns, hbars, tiles, compact } from '../charts.mjs';

const ORGS = labsTop.slice(0, 18).map(([o]) => o).sort();

const pricesPage = {
  path: 'prices.html', title: 'Live prices',
  desc: `Real prices for ${MARKET.models} AI models from ${MARKET.labs} labs, across ${MARKET.providers} inference providers: cheapest provider price per million tokens, context and uptime.`,
  body: () => `
<section class="rail sec nob">
  <div class="row" style="justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div>${eyebrow('Live prices')}${title(`${MARKET.models} models.`, 'Real market prices.', 'h1')}</div><span class="live"><i></i>Snapshot ${esc(MARKET.when)}</span></div>
  <p class="lead" style="max-width:760px;margin-top:14px">The cheapest price any provider charges today for each model, per million tokens, with how many providers serve it, its context window and its uptime over the last day.</p>
  <div class="ptools" data-ptools>
    <input type="search" class="input" id="p-q" placeholder="Search models or labs" aria-label="Search models">
    <select class="input" id="p-kind" aria-label="Type"><option value="all">All types</option><option value="text">Text</option><option value="vision">Text + vision</option><option value="image">Image output</option><option value="audio">Audio output</option></select>
    <select class="input" id="p-org" aria-label="Lab"><option value="all">All labs</option>${ORGS.map((o) => `<option>${esc(o)}</option>`).join('')}</select>
    <label class="pchk"><input type="checkbox" id="p-open"> Open weights</label>
    <label class="pchk"><input type="checkbox" id="p-tee"> TEE option</label>
    <label class="pchk"><input type="checkbox" id="p-free"> Free tier</label>
    <span class="muted" id="p-count" style="margin-left:auto;font-size:14px"></span>
  </div>
  <div class="scroll pwrap"><table class="ptable" id="ptable"><thead><tr>
    <th><button data-sort="n">Model</button></th>
    <th><button data-sort="c">Input /M</button></th>
    <th><button data-sort="d">Output /M</button></th>
    <th><button data-sort="p" class="on">Providers ↓</button></th>
    <th><button data-sort="x">Context</button></th>
    <th><button data-sort="u">Uptime 24h</button></th>
    <th><button data-sort="r">Released</button></th>
    <th></th></tr></thead><tbody></tbody></table></div>
  <noscript><p class="lead">Turn on JavaScript to filter the table. Top models: ${MODELS.slice(0, 20).map((m) => `${esc(m.orgName)} ${esc(m.name)} ${usd(m.bin)}/${usd(m.bout)}`).join(', ')}.</p></noscript>
  <p class="srcnote">Input and output show the cheapest provider for each model; the listed price is shown under it when a provider is cheaper. “TEE option” marks models with a confidential-computing endpoint. Prices change often, so check them before you rely on them. ${sourceNote('models')}.</p>
</section>
<script type="application/json" id="p-data">${json(modelsForClient())}</script>
<script type="application/json" id="p-logo">${json({ base: u('assets/logos/'), map: logoMap() })}</script>
<script>window.slPage=(window.slPage||[]).concat(({$,$$})=>{
  const rows=JSON.parse($('#p-data').textContent),LG=JSON.parse($('#p-logo').textContent);
  const badge=o=>LG.map[o]?'<span class="mono logo" style="width:26px;height:26px" aria-hidden="true"><img src="'+LG.base+LG.map[o]+'.svg" alt="" width="26" height="26" loading="lazy" decoding="async"></span>':'<span class="mono" style="--hue:'+hue(o)+';width:26px;height:26px;font-size:12px" aria-hidden="true">'+esc(o.replace(/[^A-Za-z0-9]/g,'').slice(0,1).toUpperCase())+'</span>';
  const tb=$('#ptable tbody'),q=$('#p-q'),k=$('#p-kind'),o=$('#p-org'),op=$('#p-open'),te=$('#p-tee'),fr=$('#p-free'),cnt=$('#p-count');let sort='p',dir=-1;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const usd=v=>v===0?'Free':v<0.1?'$'+(+v.toPrecision(3)):v<10?'$'+v.toFixed(2):'$'+(+v.toFixed(1));
  const ctx=n=>n>=1e6?(+(n/1e6).toFixed(2))+'M':n>=1e3?Math.round(n/1e3)+'K':(n||'—');
  const hue=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,7);
  const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const date=t=>{const d=new Date(t*1000);return M[d.getUTCMonth()]+' '+d.getUTCFullYear()};
  const tags=r=>(r.w?'<span class="badge">Open</span>':'')+(r.t?'<span class="badge tee">TEE</span>':'')+(r.f?'<span class="badge g">Free tier</span>':'');
  const row=r=>'<tr id="'+r.s+'"><td><div class="pcell"><span class="nm">'+badge(r.o)+'<span><span class="pn">'+esc(r.n)+'</span><small>'+esc(r.o)+' · '+r.k+'</small></span></span><span class="ptags">'+tags(r)+'</span></div></td>'
    +'<td class="num">'+usd(r.c)+(r.c<r.a?'<small class="was">'+usd(r.a)+' listed</small>':'')+'</td><td class="num">'+usd(r.d)+(r.d<r.b?'<small class="was">'+usd(r.b)+' listed</small>':'')+'</td>'
    +'<td class="num">'+(r.p||'—')+'</td><td class="num">'+ctx(r.x)+'</td><td class="num">'+(r.u==null?'—':r.u.toFixed(1)+'%')+'</td><td class="num">'+date(r.r)+'</td>'
    +'<td><button class="copy" data-copy="'+esc(r.i)+'" aria-label="Copy model ID '+esc(r.i)+'" title="Copy model ID"><svg viewBox="0 0 24 24" width="15" height="15"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></td></tr>';
  const render=()=>{const s=q.value.trim().toLowerCase();
    let list=rows.filter(r=>(k.value==='all'||r.k===k.value)&&(o.value==='all'||r.o===o.value)&&(!op.checked||r.w)&&(!te.checked||r.t)&&(!fr.checked||r.f)&&(!s||(r.n+' '+r.o+' '+r.i).toLowerCase().includes(s)));
    list.sort((a,b)=>{const x=a[sort],y=b[sort];if(x==null)return 1;if(y==null)return -1;return (typeof x==='string'?x.localeCompare(y):x-y)*dir});
    cnt.textContent=list.length+' of '+rows.length+' models';
    tb.innerHTML=list.map(row).join('')||'<tr><td colspan="8" class="muted" style="padding:30px">No models match these filters.</td></tr>';};
  [q,k,o,op,te,fr].forEach(e=>e.addEventListener('input',render));
  $$('[data-sort]').forEach(b=>b.addEventListener('click',()=>{if(sort===b.dataset.sort)dir*=-1;else{sort=b.dataset.sort;dir=(sort==='n'||sort==='c'||sort==='d')?1:-1}$$('[data-sort]').forEach(x=>{x.classList.toggle('on',x===b);x.textContent=x.textContent.replace(/ [↑↓]$/,'')});b.textContent+=dir>0?' ↑':' ↓';render()}));
  render();
  if(location.hash){const el=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(el){el.classList.add('flash');el.scrollIntoView({block:'center'})}}
});</script>
${cta()}`,
};

// ---------- SporeStats ----------
const H = CH.usdc.hour;
const hhmm = (t) => { const d = new Date(t * 1000); return `${String(d.getUTCHours()).padStart(2, '0')}:00`; };
const mostServed = MODELS.filter((m) => m.prov).slice(0, 10);

const statsPage = {
  path: 'stats.html', title: 'SporeStats',
  desc: `Real numbers behind Sporelink: the AI model market (${MARKET.models} models, ${MARKET.providers} providers) and Base activity, including USDC transfers in the last hour.`,
  body: () => `
<section class="rail sec nob">
  <div class="row" style="justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div>${eyebrow('SporeStats')}${title('The market and the chain,', 'in real numbers.', 'h1')}</div><span class="live"><i></i>Snapshot ${esc(CH.when)}</span></div>
  <p class="lead" style="max-width:780px;margin-top:14px">The AI model market the Sporelink Gateway routes across, and Base, the chain Sporelink is built on, with its dollar, USDC. Both read from public sources, each with its time. For the Sporelink network itself (who is online, published agents, Spore Points) see <a class="link" href="${u('network.html')}">the live network</a>.</p>
  <p class="srcnote" data-live-note hidden></p>
</section>

<section class="rail sec" id="market">
  ${eyebrow('AI model market')}${title(`${MARKET.models} models,`, `${MARKET.providers} providers.`)}
  <div style="margin-top:28px">${tiles([
    ['Models priced', MARKET.models.toLocaleString('en-US'), `${MARKET.listed} listings incl. variants`, 'market.models:int'],
    ['Inference providers', String(MARKET.providers), 'serving at least one model', 'market.providers:int'],
    ['AI labs', String(MARKET.labs), `${MARKET.open} open-weight models`, 'market.labs:int'],
    ['Median output price', `${usd(MARKET.medianOut)}/M`, 'cheapest provider, paid models', 'market.medianOut:perM'],
  ])}</div>
  <div class="grid2" style="margin-top:16px">
    <div class="chartbox"><h4>New models per month <span class="muted" style="font-size:13px">last 12 months</span></h4>${columns(releases.map((r) => ({ x: r.label, v: r.n, tip: `${r.label}: ${r.n} model${r.n === 1 ? '' : 's'} released` })), { label: 'New models released per month, last 12 months', xEvery: 2, head: ['Month', 'Models'], cell: (d) => [d.x, String(d.v)] })}</div>
    <div class="chartbox"><h4>Providers by models served <span class="muted" style="font-size:13px">top 10</span></h4>${hbars(PROVIDERS.slice(0, 10).map(([k, v]) => ({ k, v, icon: provBadge(k, 18), tip: `${k} serves ${v} model${v === 1 ? '' : 's'}` })), { label: 'Inference providers by number of models served, top 10', head: ['Provider', 'Models'] })}</div>
  </div>
  <div class="grid2" style="margin-top:16px">
    <div class="chartbox"><h4>Labs by models listed <span class="muted" style="font-size:13px">top 10</span></h4>${hbars(labsTop.slice(0, 10).map(([k, v]) => ({ k, v, icon: badge(k, 18), tip: `${k}: ${v} models` })), { label: 'AI labs by number of models listed, top 10', head: ['Lab', 'Models'] })}</div>
    <div class="chartbox"><h4>Most-served models <span class="muted" style="font-size:13px">by provider count</span></h4><div class="scroll"><table class="table mtab"><thead><tr><th>Model</th><th>Providers</th><th>In /M</th><th>Out /M</th></tr></thead><tbody>${mostServed.map((m) => `<tr><td><a class="nm" href="${u('prices.html')}#${m.slug}">${badge(m.orgName, 20)}<span>${esc(m.name)}</span></a></td><td class="num">${m.prov}</td><td class="num">${usd(m.bin)}</td><td class="num">${usd(m.bout)}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <p class="srcnote">${sourceNote('models')}.</p>
</section>

<section class="rail sec" id="chain">
  ${eyebrow('Base')}${title('Base,', 'block by block.')}
  <div style="margin-top:28px">${tiles([
    ['Latest block', CH.block.toLocaleString('en-US'), `chain ID ${CH.id}`, 'chain.block:int'],
    ['Average block time', `${CH.blockSec.toFixed(3)} s`, 'over the last 200,000 blocks'],
    ['Gas price', `${+CH.gwei.toFixed(4)} gwei`, 'paid in ETH', 'chain.gwei:gwei'],
    ['User transactions / s', String(CH.tps), 'last 120 blocks', 'chain.tps:num'],
  ])}</div>
  <div class="grid2" style="margin-top:16px">
    <div class="chartbox"><h4>Transactions per block <span class="muted" style="font-size:13px">last ${CH.recent.length} blocks</span></h4>${columns(CH.recent.map((b) => ({ x: `#${String(b.n).slice(-4)}`, v: Math.max(0, b.tx - 1), tip: `Block ${b.n.toLocaleString('en-US')}: ${Math.max(0, b.tx - 1)} user tx, ${b.gas.toLocaleString('en-US')} gas` })), { label: `User transactions per block, last ${CH.recent.length} blocks`, xEvery: 15, head: ['Block', 'User transactions'], cell: (d) => [d.tip.split(':')[0].replace('Block ', ''), String(d.v)] })}</div>
    <div class="chartbox"><h4>Transactions per second <span class="muted" style="font-size:13px">sampled hourly, last 24 h</span></h4>${columns(CH.hours.map((h) => ({ x: hhmm(h.t), v: h.tps, tip: `${hhmm(h.t)} UTC: ${h.tps} tx/s (50-block sample)` })), { label: 'User transactions per second, one 50-block sample per hour, last 24 hours (UTC)', xEvery: 6, head: ['Hour (UTC)', 'Tx per second'], cell: (d) => [d.x, String(d.v)] })}</div>
  </div>
  <p class="srcnote">One system transaction per block (the L1 info deposit) is left out of these counts. Hourly figures come from 50 consecutive blocks at the start of each hour, so they are samples, not totals. Chain running since ${esc(CH.since)}. ${sourceNote('chain')}. <a class="link" href="${CH.explorer}" target="_blank" rel="noopener">Explorer ${I.ne}</a></p>
</section>

<section class="rail sec" id="usdc">
  ${eyebrow('USDC')}${title('USDC,', 'the dollar on Base.')}
  <p class="lead" style="max-width:720px">USDC (USD Coin) is the Circle dollar stablecoin, issued natively on Base. These are its real figures, read from the token contract and every one of its transfer events in the hour. Check any address yourself with <code>sporelink usdc 0x…</code>.</p>
  <div style="margin-top:28px">${tiles([
    ['Supply on Base', `$${big(CH.usdc.totalSupply)}`, 'total supply of the token contract', 'usdc.supply:usdBig'],
    ['Transfers, last hour', H.transfers.toLocaleString('en-US'), `${H.senders.toLocaleString('en-US')} sending addresses`, 'usdc.transfers:int'],
    ['Volume, last hour', `$${big(H.volume)}`, `largest single transfer $${big(H.largest)}`, 'usdc.volume:usdBig'],
    ['Receiving addresses', H.receivers.toLocaleString('en-US'), 'last hour', 'usdc.receivers:int'],
  ])}</div>
  <div class="grid2" style="margin-top:16px">
    <div class="chartbox"><h4>USDC transfers per 5 minutes <span class="muted" style="font-size:13px">last hour</span></h4>${columns(H.buckets.map((b, i) => ({ x: `−${60 - i * 5}m`, v: b.n, tip: `${60 - i * 5}–${55 - i * 5} min ago: ${b.n.toLocaleString('en-US')} transfers, $${compact(b.vol)} moved` })), { label: 'USDC transfers per 5-minute window, last hour', xEvery: 3, head: ['Window', 'Transfers'], cell: (d) => [d.x, d.v.toLocaleString('en-US')] })}</div>
    <div class="chartbox"><h4>Contract</h4><dl class="kv">
      <div><dt>Token</dt><dd>${esc(CH.usdc.name)} (${esc(CH.usdc.symbol)})</dd></div>
      <div><dt>Decimals</dt><dd>${CH.usdc.decimals}</dd></div>
      <div><dt>Address</dt><dd><code class="addr">${CH.usdc.address}</code><button class="copy" data-copy="${CH.usdc.address}" aria-label="Copy USDC contract address">${I.copy}</button></dd></div>
      <div><dt>Network</dt><dd>Base mainnet, chain ID ${CH.id}</dd></div>
      <div><dt>Issuer</dt><dd>Circle</dd></div>
    </dl><div class="btns" style="margin-top:14px">${btn(`View on Basescan ${I.ne}`, CH.usdcUrl, 'ghost')}</div></div>
  </div>
  <p class="srcnote">${sourceNote('chain')}. Transfer events come from the public node base-rpc.publicnode.com, because mainnet.base.org does not serve event logs.</p>
</section>

<section class="rail sec" id="spore">
  ${eyebrow('SPORE')}${title('SPORE,', 'the Sporelink token.')}
  <p class="lead" style="max-width:720px">SPORE is the Sporelink token on Base. The figures below are read from its contract. This address, also posted on <a class="link" href="https://x.com/usesporelink" target="_blank" rel="noopener">@usesporelink</a>, is the only official one: any other address that claims to be SPORE is fake. Spore Points are separate: a score for creators with no cash value.</p>
  <div style="margin-top:28px">${tiles([
    ['Total supply', `${Math.round(SPORE.totalSupply || 0).toLocaleString('en-US')}`, `${esc(SPORE.symbol)}, read from the contract`],
    ['Decimals', String(SPORE.decimals), 'ERC-20'],
    ['Network', 'Base', `chain ID ${CH.id}`],
    ['Symbol', esc(SPORE.symbol), esc(SPORE.name)],
  ])}</div>
  <div class="grid2" style="margin-top:16px">
    <div class="cardx"><h3>Tips</h3><p class="muted">Tip the creator of an agent you like in SPORE, wallet to wallet on Base. Sporelink never holds it and takes nothing. <a class="link" href="docs/faq.html">How tips work</a></p></div>
    <div class="cardx"><h3>Holder badge</h3><p class="muted">Creators whose profile wallet holds SPORE get a $SPORE holder badge next to their handle, read live from Base. <a class="link" href="points.html">See the creators</a></p></div>
  </div>
  <div class="chartbox" style="margin-top:16px"><h4>Contract</h4><dl class="kv">
      <div><dt>Token</dt><dd>${esc(SPORE.name)} (${esc(SPORE.symbol)})</dd></div>
      <div><dt>Address</dt><dd>${SPORE.address ? `<code class="addr">${SPORE.address}</code><button class="copy" data-copy="${SPORE.address}" aria-label="Copy the SPORE contract address">${I.copy}</button>` : 'Coming soon'}</dd></div>
      <div><dt>Network</dt><dd>Base mainnet, chain ID ${CH.id}</dd></div>
    </dl>${SPORE.url ? `<div class="btns" style="margin-top:14px">${btn(`View on Basescan ${I.ne}`, SPORE.url, 'ghost')}</div>` : ''}</div>
  <p class="srcnote">${sourceNote('chain')}. Nothing on this site sells SPORE, and nothing here is financial advice.</p>
</section>
${cta()}`,
};

export default [pricesPage, statsPage];
