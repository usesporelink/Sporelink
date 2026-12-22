/* Sporelink network: who is online (room), published agents, runs, Spore Points, Groves,
   live figures, the gateway download, the desktop app and its gateway panel.
   Built on the helpers live.js exposes as window.SL. Everything renders a complete page
   first and lights up when Claude's capabilities answer, or on usesporelink.com when the
   network (sbnet.js, Supabase) answers. Values from other people are always set with
   textContent, never as markup. */
(() => {
  const SL = window.SL; if (!SL) return;
  const { $, $$, use, uid, toast, why, NEEDS_CLAUDE, today, ROOT } = SL;
  const safe = (name, fn) => { try { const r = fn(); if (r && typeof r.catch === 'function') r.catch((e) => console.warn('[sporelink net]', name, e)); } catch (e) { console.warn('[sporelink net]', name, e); } };
  // A form sent before its handler is attached would reload the page and lose what was typed:
  // hold the submit, then run it once the handler is ready.
  const hold = (form, say) => {
    let fn = null, waiting = false;
    form.addEventListener('submit', (e) => { e.preventDefault(); if (fn) { fn(e); return; } waiting = true; say('One moment: still loading.'); });
    return (f) => { fn = f; if (waiting) { waiting = false; f(new Event('submit')); } };
  };
  const PATH = document.body.dataset.path || '';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const clean = (v, n = 200) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g, ' ').trim().slice(0, n);
  const AVS = ['bandana', 'glasses', 'headset', 'shades', 'crown', 'red'];
  const face = (a) => `${ROOT}assets/art/m-${AVS.includes(a) ? a : 'red'}.webp`;
  const TIERS = { quick: 'Fast', default: 'Balanced', complex: 'Deep' };
  const STYLES = { brief: 'Short brief', bullets: 'Bullet points', table: 'Table', email: 'Ready-to-send message' };
  const TONES = { plain: 'Plain', friendly: 'Friendly', formal: 'Formal' };
  const WORDS = { short: 120, medium: 300, long: 700 };
  const HANDLE = /^[A-Za-z0-9_.-]{2,24}$/;
  const MAX_AGENTS = 12;
  const uerr = (m, extra) => Object.assign(new Error(m), { user: true }, extra || {});
  // usesporelink.com: the network is Supabase, you sign in with your wallet, answers come from OpenRouter
  const WEB = !SL.runtime && !!window.SLNET;
  const signinLi = (text, kind) => {
    const li = el('li', 'muted', `${text} `);
    const b = el('button', 'link', 'Sign in with your wallet'); b.type = 'button'; b.dataset.netSignin = kind || '';
    li.appendChild(b); return li;
  };

  // ---------- who can write ----------
  let canWriteP = null;
  const canWrite = () => (canWriteP ||= use('user').then(async (u) => { if (!u) return null; try { return await u.can('data.write'); } catch (e) { return null; } }));
  const gates = async () => { const w = await canWrite(); if (w === false) $$('[data-gate]').forEach((g) => { g.hidden = false; }); };

  // ---------- live figures (live/stats, refreshed by the Sporelink team) ----------
  const big = (n) => (n >= 1e9 ? `${+(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : Math.round(n).toLocaleString('en-US'));
  const usd = (v) => (v === 0 ? 'Free' : v < 0.1 ? `$${+v.toPrecision(3)}` : v < 10 ? `$${v.toFixed(2)}` : `$${+v.toFixed(1)}`);
  const FMT = { int: (v) => Math.round(v).toLocaleString('en-US'), num: (v) => String(+(+v).toFixed(2)), perM: (v) => `${usd(v)}/M`, gwei: (v) => `${+(+v).toFixed(4)} gwei`, usdBig: (v) => `$${big(v)}`, usdM: (v) => `$${(v / 1e6).toFixed(1)}M` };
  const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`; };
  safe('live-stats', async () => {
    const targets = $$('[data-live]'); if (!targets.length) return;
    const db = await use('db'); if (!db) return;
    db.doc('live/stats').onSnapshot((snap) => {
      if (!snap.exists) return;
      const d = snap.data();
      targets.forEach((t) => {
        const [path, f] = t.dataset.live.split(':');
        const v = path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), d);
        if (typeof v !== 'number' || !isFinite(v) || !FMT[f]) return;
        if (t.dataset.v != null) t.dataset.v = String(v);
        t.textContent = FMT[f](v);
      });
      const note = `Live feed, updated ${stamp(d.at)}: model data from OpenRouter’s public API (${stamp(d.marketAt)}), chain data from Base’s public RPC (${stamp(d.chainAt)}).`;
      $$('[data-live-src]').forEach((n) => { n.textContent = note; });
      $$('[data-live-note]').forEach((n) => { n.textContent = `${note} Charts below are from the snapshot this page was built with.`; n.hidden = false; });
    }, () => {});
  });

  // ---------- online now (room presence) ----------
  const ADJ = ['mossy', 'misty', 'teal', 'amber', 'quiet', 'sunny', 'dewy', 'velvet', 'lucky', 'tiny', 'brave', 'sleepy', 'golden', 'silver', 'wild', 'soft'];
  const CAP = ['morel', 'chanterelle', 'porcini', 'oyster', 'enoki', 'shiitake', 'puffball', 'truffle', 'inkcap', 'russula', 'maitake', 'bolete'];
  const myName = (() => { try { let n = sessionStorage.getItem('sl-spore'); if (!n) { n = `${ADJ[Math.random() * ADJ.length | 0]}-${CAP[Math.random() * CAP.length | 0]}-${10 + (Math.random() * 90 | 0)}`; sessionStorage.setItem('sl-spore', n); } return n; } catch (e) { return 'a-spore'; } })();
  const pageTitle = (document.title.split(' | ')[0] || 'Home').replace('Sporelink', 'Home');
  let room = null, peers = [];
  const setActivity = (a) => { if (room) room.presence({ a: a ? clean(a, 60) : null }).catch(() => {}); };
  const renderPeers = () => {
    const people = peers.filter((p) => p.kind === 'viewer');
    const n = Math.max(1, people.length);
    $$('[data-online-n]').forEach((e) => { e.textContent = String(n); });
    $$('[data-online-word]').forEach((e) => { e.textContent = n === 1 ? 'person' : 'people'; });
    $$('[data-online-where]').forEach((e) => { e.textContent = n === 1 ? 'with this site open: just you, right now.' : `with this site open right now, counting you.`; });
    $$('[data-online]').forEach((e) => { e.hidden = false; });
    const box = $('[data-peers]'); if (!box) return;
    box.textContent = '';
    const list = el('ul', 'peer-list');
    people.slice().sort((a, b) => (b.isMe - a.isMe) || (b.updatedAt - a.updatedAt)).forEach((p) => {
      const pr = p.presence || {};
      const li = el('li', p.isMe ? 'me' : '');
      const dot = el('span', 'dotg'); li.appendChild(dot);
      li.appendChild(el('b', '', clean(pr.n, 40) || 'a spore'));
      if (p.isMe) li.appendChild(el('span', 'tag', p.sameTab ? 'you' : 'you, other tab'));
      if (p.guest) li.appendChild(el('span', 'tag', 'guest'));
      li.appendChild(el('span', 'muted', clean(pr.a, 60) || (pr.t ? `on ${clean(pr.t, 60)}` : 'here')));
      list.appendChild(li);
    });
    box.appendChild(list);
  };
  safe('room', async () => {
    room = await use('room', 30000);
    if (!room) { const b = $('[data-peers]'); if (b) b.textContent = WEB ? 'Live presence could not connect just now. Refresh the page to try again.' : NEEDS_CLAUDE; return; }
    room.presence({ n: myName, t: clean(pageTitle, 60), p: clean(PATH, 80) }).catch(() => {});
    room.onPeers((c) => { peers = c.peers; renderPeers(); }, () => { const b = $('[data-peers]'); if (b) b.textContent = 'Live presence is not available for this view.'; });
  });

  // ---------- the network data: creators, runs, groves ----------
  const NET = { creators: new Map(), runs: new Map(), groves: new Map(), loaded: { creators: false, runs: false, groves: false } };
  const subs = [];
  const onNet = (fn) => { subs.push(fn); if (NET.loaded.creators) fn(); };
  let paint = 0;
  const changed = () => { cancelAnimationFrame(paint); paint = requestAnimationFrame(() => subs.forEach((f) => { try { f(); } catch (e) { console.warn('[sporelink net]', e); } })); };
  const watch = (db, col) => db.collection(col).onSnapshot((snap) => {
    const m = new Map(); snap.docs.forEach((d) => m.set(d.id, d.data())); NET[col] = m; NET.loaded[col] = true; changed();
  }, (e) => { console.warn('[sporelink net]', col, e); NET.loaded[col] = true; if (WEB) $$('[data-offline]').forEach((o) => { o.hidden = false; }); changed(); });
  const needsNet = () => $('[data-net-home],[data-net-agents],[data-studio],[data-groves],[data-lb-creators],[data-pub]');
  const netReady = (async () => {
    if (!needsNet()) return null;
    const db = await use('db');
    if (!db) { $$('[data-offline]').forEach((o) => { o.hidden = false; }); ['[data-net-latest]', '[data-net-top]', '[data-net-agents]', '[data-groves]', '[data-lb-creators]', '[data-lb-groves]', '[data-my-saved]'].forEach((s) => $$(s).forEach((e) => { e.textContent = ''; e.appendChild(el('li', 'muted', NEEDS_CLAUDE)); })); return null; }
    ['creators', 'runs', 'groves'].forEach((c) => watch(db, c));
    setTimeout(() => { if (!NET.loaded.creators) { NET.loaded.creators = true; changed(); } }, 10000);
    return db;
  })();

  const handleOf = (c) => clean((NET.creators.get(c) || {}).handle, 24);
  const agentsAll = () => {
    const out = [];
    NET.creators.forEach((cd, c) => {
      const h = clean(cd.handle, 24); if (!h || !cd.agents || typeof cd.agents !== 'object') return;
      Object.entries(cd.agents).slice(0, MAX_AGENTS).forEach(([aid, a]) => { if (a && typeof a === 'object' && clean(a.name)) out.push({ ...a, c, aid, handle: h, grove: cd.grove || '' }); });
    });
    return out;
  };
  // Spore Points: one per (other person, agent, UTC day), from every runner's own run log
  const score = () => {
    const byCreator = new Map(), byAgent = new Map();
    NET.runs.forEach((doc, runner) => {
      const seen = new Set();
      (Array.isArray(doc.log) ? doc.log : []).forEach((k) => {
        if (typeof k !== 'string' || seen.has(k)) return; seen.add(k);
        const [c, aid, d] = k.split('|');
        if (!c || !aid || !/^\d{4}-\d\d-\d\d$/.test(d || '') || c === runner) return;
        const cd = NET.creators.get(c); if (!cd || !cd.agents || !cd.agents[aid]) return;
        byCreator.set(c, (byCreator.get(c) || 0) + 1);
        byAgent.set(`${c}|${aid}`, (byAgent.get(`${c}|${aid}`) || 0) + 1);
      });
    });
    return { byCreator, byAgent };
  };
  const groveScores = (byCreator) => {
    const g = new Map();
    NET.groves.forEach((gd, id) => g.set(id, { id, name: clean(gd.name, 32), about: clean(gd.about, 140), members: [], points: 0, agents: 0 }));
    NET.creators.forEach((cd, c) => {
      const x = g.get(cd.grove); if (!x || !clean(cd.handle, 24)) return;
      x.members.push(c); x.points += byCreator.get(c) || 0; x.agents += cd.agents ? Object.keys(cd.agents).length : 0;
    });
    return [...g.values()].sort((a, b) => b.points - a.points || b.members.length - a.members.length);
  };

  // ---------- SPORE: creator wallets, holder badges and tips (usesporelink.com) ----------
  // A creator shows a wallet on their profile by signing a free message with it (src/net/sb.mjs).
  // Every visitor's browser checks that signature, then reads the wallet's SPORE balance from
  // Base's public RPC: the badge shows while the wallet holds SPORE. A tip is a plain SPORE
  // transfer from the tipper's wallet to that one, approved in their wallet; Sporelink holds nothing.
  const SPORE_CA = '0x3e39Be8AAFf44444ED9866e68ae9012cbd4dCCCC';
  const BASE_RPC = 'https://mainnet.base.org';
  const BASESCAN = 'https://basescan.org';
  const E18 = 10n ** 18n;
  const isAddr = (a) => typeof a === 'string' && /^0x[0-9a-fA-F]{40}$/.test(a);
  const shortA = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
  const VERIFIED = new Map(); // `${creator}|${wallet}|${signature}` -> true or false
  const HOLD = new Map(); // lowercased wallet -> { v: SPORE balance in wei (BigInt) or null, at }
  const rpcBatch = async (calls) => {
    const r = await fetch(BASE_RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(calls.map(([method, params], id) => ({ jsonrpc: '2.0', id, method, params }))) });
    const j = await r.json(); const out = []; (Array.isArray(j) ? j : [j]).forEach((x) => { if (x && typeof x.id === 'number') out[x.id] = x; }); return out;
  };
  const big0 = (x) => (x && typeof x.result === 'string' ? BigInt(x.result === '0x' ? '0x0' : x.result) : null);
  const balCall = (a) => ['eth_call', [{ to: SPORE_CA, data: `0x70a08231${a.slice(2).toLowerCase().padStart(64, '0')}` }, 'latest']];
  const readSpore = async (addrs) => {
    for (let i = 0; i < addrs.length; i += 20) {
      const part = addrs.slice(i, i + 20);
      const res = await rpcBatch(part.map(balCall)).catch(() => []);
      part.forEach((a, k) => { const v = big0(res[k]); HOLD.set(a.toLowerCase(), { v: v != null ? v : (HOLD.get(a.toLowerCase()) || {}).v ?? null, at: Date.now() }); });
    }
  };
  const fmtSpore = (v) => {
    const n = Number(v / E18) + Number((v % E18) / 10n ** 12n) / 1e6;
    return n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 2 });
  };
  const toWei = (s) => { const [w, f = ''] = s.split('.'); return BigInt(w || '0') * E18 + BigInt((f + '0'.repeat(18)).slice(0, 18)); };
  const vkey = (c, cd) => `${c}|${cd.wallet}|${cd.walletSig}`;
  const hasWallet = (cd) => !!cd && isAddr(cd.wallet) && typeof cd.walletSig === 'string' && /^0x[0-9a-fA-F]{130,600}$/.test(cd.walletSig);
  const walletOf = (c) => { const cd = NET.creators.get(c); return hasWallet(cd) && VERIFIED.get(vkey(c, cd)) === true ? cd.wallet : null; };
  const holds = (c) => { const w = walletOf(c); const h = w && HOLD.get(w.toLowerCase()); return h && h.v ? h.v : 0n; };
  let checking = false, again = false;
  const checkWallets = async () => {
    if (!WEB || !window.SLNET || !window.SLNET.verifyWallet) return;
    if (checking) { again = true; return; }
    checking = true; let any = false;
    try {
      for (const [c, cd] of [...NET.creators]) {
        if (!hasWallet(cd) || VERIFIED.has(vkey(c, cd))) continue;
        VERIFIED.set(vkey(c, cd), await window.SLNET.verifyWallet(c, cd.wallet, cd.walletSig) === true); any = true;
      }
      const need = [...new Set([...NET.creators.keys()].map(walletOf).filter(Boolean).map((a) => a.toLowerCase()))]
        .filter((a) => { const h = HOLD.get(a); return !h || Date.now() - h.at > 5 * 60e3; });
      if (need.length) { await readSpore(need); any = true; }
    } catch (e) { console.warn('[sporelink net] spore', e); } finally { checking = false; }
    if (again) { again = false; checkWallets(); } else if (any) changed();
  };
  onNet(checkWallets);
  // the $SPORE holder badge next to a creator's handle, while their shown wallet holds SPORE
  const badge = (c) => {
    const v = holds(c); if (!v) return null;
    const b = el('a', 'hbadge', '$SPORE holder'); b.href = `${BASESCAN}/token/${SPORE_CA}?a=${walletOf(c)}`; b.target = '_blank'; b.rel = 'noopener';
    b.title = `This creator’s wallet holds ${fmtSpore(v)} SPORE on Base`; return b;
  };
  const byline = (a, cls = 'muted') => { const p = el('p', `${cls} byline`, `by @${a.handle}`); const b = badge(a.c); if (b) p.appendChild(b); return p; };

  // ---------- tipping a creator in SPORE ----------
  let tipUi = null;
  const tipDialog = () => {
    if (tipUi) return tipUi;
    const d = el('dialog', 'dlg tip-dlg'); d.setAttribute('aria-labelledby', 'tip-title');
    d.innerHTML = `<div class="dlg-in">
      <div class="dlg-h"><h3 id="tip-title">Tip</h3><button class="ico" type="button" data-x aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <p class="tip-lead" data-lead></p>
      <dl class="kv tip-kv"><div><dt>To</dt><dd><code data-to></code> <a class="link" data-to-link target="_blank" rel="noopener">Basescan ↗</a></dd></div><div><dt>Token</dt><dd>SPORE on Base</dd></div><div><dt>Your SPORE</dt><dd data-mine>Connect your wallet to see it</dd></div></dl>
      <form class="form tip-form" novalidate>
        <label>Amount of SPORE<input name="amt" inputmode="decimal" autocomplete="off" placeholder="100" required></label>
        <div class="tip-chips" data-chips><button type="button" class="tag" data-a="10">10</button><button type="button" class="tag" data-a="100">100</button><button type="button" class="tag" data-a="1000">1,000</button></div>
        <p class="fine">Your wallet shows the transfer and asks you to approve it, and pays a small network fee in ETH on Base. A tip goes straight to the creator and cannot be undone.</p>
        <div class="btns"><button class="btn btn-fill" type="submit" data-go>Send tip</button><button class="btn btn-ghost" type="button" data-x>Close</button></div>
        <p class="lx-err" role="alert" data-err hidden></p>
        <p class="tip-status" aria-live="polite" data-st></p>
      </form></div>`;
    document.body.appendChild(d);
    const q = (s) => d.querySelector(s);
    const form = q('form'), amt = form.elements.amt, go = q('[data-go]'), errEl = q('[data-err]'), st = q('[data-st]'), mine = q('[data-mine]');
    const say = (m) => { errEl.textContent = m || ''; errEl.hidden = !m; };
    let cur = null, busy = false;
    d.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => d.close()));
    q('[data-chips]').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) { amt.value = b.dataset.a; say(''); } });
    const showMine = async (me) => {
      if (!me) { mine.textContent = 'Connect your wallet to see it'; return null; }
      const [b] = await rpcBatch([balCall(me)]).catch(() => []); const v = big0(b);
      mine.textContent = v == null ? 'not available' : `${fmtSpore(v)} SPORE`; return v;
    };
    const link = (href, text) => { const a = el('a', 'link', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (!cur || busy) return;
      say(''); st.textContent = '';
      const s = amt.value.trim().replace(/,/g, '');
      if (!/^\d{1,12}(\.\d{1,18})?$/.test(s) || toWei(s) <= 0n) { say('Enter an amount of SPORE, like 100.'); amt.focus(); return; }
      const W = window.SLW; if (!W || !W.sendSpore) { say('Tipping needs the wallet sign-in, which is not available on this page.'); return; }
      busy = true; go.disabled = true;
      try {
        let me = W.address();
        if (!me) { st.textContent = 'Connect your wallet…'; me = await W.connect(); }
        if (me.toLowerCase() === cur.to.toLowerCase()) throw uerr('That is your own wallet: pick another creator to tip.');
        st.textContent = 'Checking your balance on Base…';
        const [sb, eb] = await rpcBatch([balCall(me), ['eth_getBalance', [me, 'latest']]]).catch(() => []);
        const have = big0(sb), eth = big0(eb);
        mine.textContent = have == null ? 'not available' : `${fmtSpore(have)} SPORE`;
        if (have != null && have < toWei(s)) throw uerr(`Your wallet holds ${fmtSpore(have)} SPORE on Base: not enough for this tip.`);
        if (eth === 0n) throw uerr('Your wallet has no ETH on Base for the network fee.');
        st.textContent = 'Approve the tip in your wallet…';
        const hash = await W.sendSpore(cur.to, s);
        st.textContent = 'Sent. Waiting for Base to confirm… ';
        if (/^0x[0-9a-fA-F]{64}$/.test(hash || '')) st.appendChild(link(`${BASESCAN}/tx/${hash}`, 'View on Basescan ↗'));
        let rc = null;
        for (let i = 0; i < 60 && !rc; i++) { await new Promise((r) => setTimeout(r, 1500)); const [x] = await rpcBatch([['eth_getTransactionReceipt', [hash]]]).catch(() => []); rc = x && x.result; }
        st.textContent = rc ? (rc.status === '0x1' ? `Confirmed on Base: you tipped @${cur.handle} ${Number(s).toLocaleString('en-US', { maximumFractionDigits: 6 })} SPORE. ` : 'The transfer failed on Base, so nothing was sent. ') : 'Not confirmed yet. It usually takes a few seconds: check it on Basescan. ';
        st.appendChild(link(`${BASESCAN}/tx/${hash}`, 'View on Basescan ↗'));
        if (rc && rc.status === '0x1') { toast(`Tip sent to @${cur.handle}`); amt.value = ''; HOLD.delete(cur.to.toLowerCase()); showMine(me); checkWallets(); }
      } catch (e2) {
        st.textContent = '';
        if (!(e2 && e2.cancel)) say(e2 && e2.user ? e2.message : 'The tip did not go through. Nothing was sent; please try again.');
        else say(e2.message || 'Cancelled. Nothing was sent.');
      } finally { busy = false; go.disabled = false; }
    });
    tipUi = {
      open(c) {
        const to = walletOf(c); if (!to) { toast('This creator has not turned on SPORE tips.'); return; }
        cur = { c, to, handle: handleOf(c) };
        q('#tip-title').textContent = `Tip @${cur.handle}`;
        q('[data-lead]').textContent = `Send SPORE from your wallet straight to @${cur.handle}’s wallet on Base. Sporelink never holds it and takes nothing.`;
        q('[data-to]').textContent = shortA(to); q('[data-to]').title = to; q('[data-to-link]').href = `${BASESCAN}/address/${to}`;
        say(''); st.textContent = ''; amt.value = '';
        showMine(window.SLW && window.SLW.address());
        if (d.showModal) d.showModal(); else d.setAttribute('open', '');
        setTimeout(() => amt.focus(), 50);
      },
    };
    return tipUi;
  };
  const tipBtn = (c, cls = 'btn btn-ghost btn-sm') => {
    if (!WEB || !walletOf(c)) return null;
    const b = el('button', cls, 'Tip'); b.type = 'button'; b.title = `Tip @${handleOf(c)} in SPORE`;
    b.addEventListener('click', () => tipDialog().open(c)); return b;
  };
  window.SL.tip = (c) => tipDialog().open(c);

  // ---------- recording a run (for the creator's points) ----------
  const recordRun = async (c, aid) => {
    const [db, me, w] = await Promise.all([use('db'), uid(), canWrite()]);
    if (!db || !me || c === me || w === false) return false;
    const key = `${c}|${aid}|${today()}`;
    const ref = db.doc(`runs/${me}`);
    const snap = await ref.get();
    const log = snap.exists && Array.isArray(snap.data().log) ? [...snap.data().log] : [];
    if (log.includes(key)) return 'already';
    const cutoff = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
    const kept = log.filter((k) => typeof k === 'string' && (k.split('|')[2] || '') >= cutoff).slice(-999);
    kept.push(key);
    await ref.set({ log: kept, updated: Date.now() });
    return true;
  };

  // ---------- run dialog ----------
  const runPrompt = (a, task) => {
    const style = { brief: 'a short brief in plain prose', bullets: 'clear bullet points', table: 'a compact plain-text table where it helps, otherwise short paragraphs', email: 'a ready-to-send message' }[a.style] || 'a short brief in plain prose';
    return `You are "${clean(a.name, 32)}", an AI agent someone published on the Sporelink network.\nYour job: ${clean(a.job, 600)}\n\nWrite ${style}, in a ${(TONES[a.tone] || 'Plain').toLowerCase()} tone, about ${WORDS[a.length] || 300} words. Use plain text: no Markdown headings.${a.unsure !== false ? ' When you are not sure of something, say so plainly instead of guessing.' : ''} You cannot browse the web or use tools; work from your own knowledge and say when something may be out of date. Never ask the person for passwords, keys or personal data. Today is ${today()}. Reply in the language the task is written in.\n\nTask:\n${task}`;
  };
  safe('run-dialog', () => {
    const dlg = $('[data-run-dlg]'); if (!dlg) return;
    const form = $('[data-run-form]', dlg), ta = $('textarea', form), go = $('[data-run-go]', dlg), stop = $('[data-run-stop]', dlg);
    const outbox = $('[data-run-outbox]', dlg), out = $('[data-run-out]', dlg), meta = $('[data-run-meta]', dlg);
    let cur = null, busy = false, ctrl = null;
    const open = (a) => {
      cur = a;
      $('[data-run-face]', dlg).src = face(a.avatar);
      $('[data-run-name]', dlg).textContent = clean(a.name, 32);
      $('[data-run-name2]', dlg).textContent = clean(a.name, 32);
      const by = $('[data-run-by]', dlg); by.textContent = `by @${a.handle}`;
      const bd = badge(a.c); if (bd) by.appendChild(bd);
      const tb = tipBtn(a.c, 'link run-tip'); if (tb) { tb.textContent = 'Tip in SPORE'; by.appendChild(tb); }
      $('[data-run-job]', dlg).textContent = clean(a.job, 600);
      $('[data-run-cfg]', dlg).textContent = `${SL.brain ? SL.brain(TIERS[a.tier] ? a.tier : 'default', TIERS) : `Claude · ${TIERS[a.tier] || 'Balanced'}`} · ${STYLES[a.style] || 'Short brief'} · ${TONES[a.tone] || 'Plain'}`;
      outbox.hidden = true; out.textContent = ''; meta.textContent = ''; ta.value = '';
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      setTimeout(() => ta.focus(), 50);
    };
    window.SL.openRun = open;
    $('[data-run-close]', dlg).addEventListener('click', () => { if (ctrl) ctrl.abort(); dlg.close(); });
    dlg.addEventListener('close', () => { if (ctrl) ctrl.abort(); setActivity(null); });
    stop.addEventListener('click', () => { if (ctrl) ctrl.abort(); });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const task = ta.value.trim(); if (!cur || busy || !task) return;
      outbox.hidden = false;
      const sample = await use('sample');
      if (!sample) {
        if (WEB && window.SLAI) { out.textContent = 'Connect OpenRouter to run agents on this website. Free models cost nothing; Claude uses your OpenRouter credit.'; window.SLAI.open(); }
        else out.textContent = NEEDS_CLAUDE.replace('This works', 'Running agents works');
        return;
      }
      busy = true; go.disabled = true; stop.hidden = false; out.textContent = '…'; meta.textContent = '';
      setActivity(`running ${clean(cur.name, 32)}`);
      ctrl = new AbortController(); const t0 = performance.now();
      try {
        const r = await sample(runPrompt(cur, task.slice(0, 4000)), { onText: ({ text }) => { out.textContent = text; }, signal: ctrl.signal, cache: false, modelTier: TIERS[cur.tier] ? cur.tier : 'default' });
        out.textContent = r.text + (r.truncated ? '\n\n[The answer was cut short.]' : '');
        let rec = false; try { rec = await recordRun(cur.c, cur.aid); } catch (e2) { rec = false; }
        const me = await uid();
        meta.textContent = `${r.label || 'Your Claude'} · ${((performance.now() - t0) / 1000).toFixed(1)} s · ${rec === true ? `run recorded: @${cur.handle} earns a point today` : rec === 'already' ? 'already counted for today' : me === cur.c ? 'your own agent: no point' : WEB && !me ? 'not counted: sign in with your wallet so your runs earn creators points' : WEB ? 'not recorded just now' : 'not recorded (view-only link)'}`;
      } catch (e2) {
        out.textContent = (e2 && e2.text ? e2.text + '\n\n' : '') + (WEB && SL.errText ? SL.errText(e2) : e2 && e2.code === 'rate_limited' ? 'Claude is busy for this page right now. Wait a minute, then try again.' : e2 && e2.code === 'not_granted' ? 'This page is not allowed to use Claude. Allow it when Claude asks, then try again.' : e2 && e2.name === 'AbortError' ? 'Stopped.' : 'Claude could not answer just now. Please try again.');
      } finally { busy = false; go.disabled = false; stop.hidden = true; ctrl = null; setActivity(null); }
    });
    // open from a link: network.html#run=<creator>|<agent>
    const fromHash = () => {
      const m = /^#run=([^|]+)\|(.+)$/.exec(decodeURIComponent(location.hash)); if (!m) return;
      const a = agentsAll().find((x) => x.c === m[1] && x.aid === m[2]); if (a) { history.replaceState(null, '', location.pathname + '#agents'); open(a); }
    };
    onNet(fromHash);
    window.addEventListener('hashchange', fromHash);
  });

  // ---------- agent cards ----------
  const agentCard = (a, runs, me) => {
    const card = el('article', 'acard');
    const top = el('div', 'acard-top');
    const img = el('img'); img.src = face(a.avatar); img.alt = ''; img.loading = 'lazy'; top.appendChild(img);
    const t = el('div'); t.appendChild(el('h3', '', clean(a.name, 32))); t.appendChild(byline(a)); top.appendChild(t);
    if (a.c === me) top.appendChild(el('span', 'tag', 'yours'));
    card.appendChild(top);
    card.appendChild(el('p', 'acard-job', clean(a.job, 220)));
    const foot = el('div', 'acard-foot');
    foot.appendChild(el('span', 'muted', `${TIERS[a.tier] || 'Balanced'} · ${runs} run${runs === 1 ? '' : 's'}`));
    const b = el('button', 'btn btn-ghost btn-sm', 'Run'); b.type = 'button';
    b.addEventListener('click', () => (window.SL.openRun ? window.SL.openRun(a) : (location.href = `${ROOT}network.html#run=${encodeURIComponent(`${a.c}|${a.aid}`)}`)));
    const acts = el('span', 'acard-acts'); const tb = a.c !== me ? tipBtn(a.c) : null; if (tb) acts.appendChild(tb); acts.appendChild(b);
    foot.appendChild(acts); card.appendChild(foot);
    return card;
  };

  safe('directory', async () => {
    const grid = $('[data-net-agents]'); if (!grid) return;
    const q = $('[data-net-q]'), count = $('[data-net-count]');
    let sort = 'new';
    $$('[data-net-sort] [data-s]').forEach((b) => b.addEventListener('click', () => { sort = b.dataset.s; $$('[data-net-sort] [data-s]').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    if (q) q.addEventListener('input', () => draw());
    const me = await uid();
    const draw = () => {
      if (!NET.loaded.creators) return;
      const { byAgent } = score();
      const term = (q && q.value.trim().toLowerCase()) || '';
      let list = agentsAll().map((a) => ({ ...a, runs: byAgent.get(`${a.c}|${a.aid}`) || 0 }));
      const total = list.length;
      if (term) list = list.filter((a) => `${a.name} ${a.job} ${a.handle}`.toLowerCase().includes(term));
      list.sort(sort === 'top' ? (x, y) => y.runs - x.runs || (y.at || 0) - (x.at || 0) : (x, y) => (y.at || 0) - (x.at || 0));
      grid.textContent = '';
      if (!list.length) {
        const empty = el('div', 'cardx empty');
        empty.appendChild(el('h3', '', total ? 'No agent matches that search.' : 'No agents published yet.'));
        empty.appendChild(el('p', 'muted', total ? 'Try another word.' : 'Be the first: launch an agent, then publish it.'));
        if (!total) { const a = el('a', 'btn btn-fill', 'Launch an agent'); a.href = `${ROOT}launch.html#launcher`; empty.appendChild(a); }
        grid.appendChild(empty);
      } else list.forEach((a) => grid.appendChild(agentCard(a, a.runs, me)));
      if (count) count.textContent = `${total} agent${total === 1 ? '' : 's'} published by ${new Set(agentsAll().map((a) => a.c)).size} creator${new Set(agentsAll().map((a) => a.c)).size === 1 ? '' : 's'}. Live from the network.`;
    };
    onNet(draw);
  });

  // ---------- home: newest agents and top creators ----------
  safe('net-home', () => {
    const latest = $('[data-net-latest]'), top = $('[data-net-top]'); if (!latest && !top) return;
    onNet(() => {
      if (!NET.loaded.creators) return;
      const { byCreator } = score();
      if (latest) {
        latest.textContent = '';
        const list = agentsAll().sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 5);
        if (!list.length) latest.appendChild(el('li', 'muted', 'No agents yet. Publish the first one.'));
        list.forEach((a) => {
          const li = el('li'); const link = el('a'); link.href = `${ROOT}network.html#run=${encodeURIComponent(`${a.c}|${a.aid}`)}`;
          const img = el('img'); img.src = face(a.avatar); img.alt = ''; link.appendChild(img);
          link.appendChild(el('b', '', clean(a.name, 32))); link.appendChild(el('span', 'muted', `@${a.handle}`));
          li.appendChild(link); latest.appendChild(li);
        });
      }
      if (top) {
        top.textContent = '';
        const list = [...byCreator].filter(([c]) => handleOf(c)).sort((x, y) => y[1] - x[1]).slice(0, 5);
        if (!list.length) top.appendChild(el('li', 'muted', 'No points yet: run someone’s agent.'));
        list.forEach(([c, p]) => { const li = el('li'); const nm = el('b', '', `@${handleOf(c)}`); const bd = badge(c); if (bd) nm.appendChild(bd); li.appendChild(nm); li.appendChild(el('span', 'muted', `${p} pt${p === 1 ? '' : 's'}`)); top.appendChild(li); });
      }
    });
  });

  // ---------- leaderboards ----------
  safe('points', async () => {
    const lc = $('[data-lb-creators]'), lg = $('[data-lb-groves]'); if (!lc && !lg) return;
    const me = await uid();
    onNet(() => {
      if (!NET.loaded.creators || !NET.loaded.runs) return;
      const { byCreator } = score();
      const rows = [...NET.creators.keys()].filter((c) => handleOf(c)).map((c) => [c, byCreator.get(c) || 0]).sort((x, y) => y[1] - x[1] || handleOf(x[0]).localeCompare(handleOf(y[0])));
      if (lc) {
        lc.textContent = '';
        if (!rows.length) lc.appendChild(el('li', 'muted', 'No creators yet. Publish an agent to appear here.'));
        rows.slice(0, 25).forEach(([c, p]) => { const li = el('li', c === me ? 'me' : ''); const nm = el('b', '', `@${handleOf(c)}`); const bd = badge(c); if (bd) nm.appendChild(bd); li.appendChild(nm); const g = NET.groves.get((NET.creators.get(c) || {}).grove); if (g) li.appendChild(el('span', 'muted', clean(g.name, 32))); li.appendChild(el('span', 'pts', `${p}`)); lc.appendChild(li); });
      }
      if (lg) {
        lg.textContent = '';
        const gs = groveScores(byCreator);
        if (!gs.length) lg.appendChild(el('li', 'muted', 'No Groves yet. Start the first one.'));
        gs.slice(0, 15).forEach((g) => { const li = el('li'); li.appendChild(el('b', '', g.name)); li.appendChild(el('span', 'muted', `${g.members.length} member${g.members.length === 1 ? '' : 's'}`)); li.appendChild(el('span', 'pts', `${g.points}`)); lg.appendChild(li); });
      }
      const you = $('[data-you-pts]');
      if (you && me && handleOf(me)) { you.hidden = false; $$('[data-my-points]').forEach((e) => { e.textContent = String(byCreator.get(me) || 0); }); const r = rows.findIndex(([c]) => c === me); $('[data-my-rank]', you).textContent = r >= 0 ? `#${r + 1}` : '–'; }
      const note = $('[data-lb-note]'); if (note) note.textContent = `Computed in your browser from ${NET.runs.size} run log${NET.runs.size === 1 ? '' : 's'} and ${NET.creators.size} creator profile${NET.creators.size === 1 ? '' : 's'}, live.`;
    });
  });

  // ---------- publishing ----------
  const PUB_FIELDS = ['name', 'job', 'avatar', 'tier', 'style', 'tone', 'length', 'unsure', 'tpl'];
  const myCreator = async () => {
    const [db, me] = await Promise.all([netReady.then(() => use('db')), uid()]);
    if (!db || !me) return null;
    const snap = await db.doc(`creators/${me}`).get();
    return { db, me, ref: db.doc(`creators/${me}`), data: snap.exists ? { ...snap.data(), agents: { ...((snap.data() || {}).agents || {}) } } : null };
  };
  const pubErr = (e) => (e && e.user ? e.message : why(e));
  const mustWrite = async () => { if ((await canWrite()) === false) throw uerr('Your link to this page is view-only. This needs contributor access: ask the person who shared it with you.'); };
  const net = {
    async profile() { const m = await myCreator(); return m && m.data; },
    async saveProfile(handle, bio) {
      await mustWrite();
      handle = String(handle || '').trim(); bio = clean(bio, 120);
      if (!HANDLE.test(handle)) throw uerr('A handle is 2 to 24 letters, numbers, dots, dashes or underscores.');
      const m = await myCreator(); if (!m) throw uerr(NEEDS_CLAUDE);
      const taken = [...NET.creators].some(([c, d]) => c !== m.me && clean(d.handle, 24).toLowerCase() === handle.toLowerCase());
      if (taken) throw uerr(`@${handle} is taken. Pick another handle.`);
      const data = { ...(m.data || { agents: {}, grove: '' }), handle, bio, updated: Date.now() };
      await m.ref.set(data); return data;
    },
    async publish(agent, handle) {
      await mustWrite();
      const m = await myCreator(); if (!m) throw uerr(NEEDS_CLAUDE);
      let data = m.data;
      if (!data || !HANDLE.test(clean(data.handle, 24))) {
        if (!handle) { throw uerr('Pick a creator handle first.', { needHandle: true }); }
        data = await net.saveProfile(handle, (data && data.bio) || '');
      }
      const agents = { ...(data.agents || {}) };
      if (!agents[agent.id] && Object.keys(agents).length >= MAX_AGENTS) throw uerr(`You can publish up to ${MAX_AGENTS} agents. Unpublish one first.`);
      const pub = {}; PUB_FIELDS.forEach((k) => { if (agent[k] !== undefined) pub[k] = typeof agent[k] === 'string' ? clean(agent[k], k === 'job' ? 600 : 40) : agent[k]; });
      pub.at = (agents[agent.id] && agents[agent.id].at) || Date.now(); pub.updated = Date.now();
      agents[agent.id] = pub;
      await m.ref.set({ ...data, agents, updated: Date.now() });
      return data.handle;
    },
    async unpublish(aid) {
      await mustWrite();
      const m = await myCreator(); if (!m || !m.data) return;
      const agents = { ...(m.data.agents || {}) }; delete agents[aid];
      await m.ref.set({ ...m.data, agents, updated: Date.now() });
    },
    async state(aid) { const m = await myCreator(); return m && m.data && m.data.agents && m.data.agents[aid] ? clean(m.data.handle, 24) : null; },
    canWrite, pubErr,
  };
  window.SL.net = net;

  safe('studio', async () => {
    const st = $('[data-studio]'); if (!st) return;
    gates();
    const form = $('[data-profile-form]'), errEl = $('[data-profile-err]'), pubList = $('[data-my-published]'), saved = $('[data-my-saved]');
    const say = (m) => { errEl.textContent = m || ''; errEl.hidden = !m; };
    const onSubmit = hold(form, say);
    const [db, me] = await Promise.all([netReady, uid()]);
    if (db && !me && WEB) {
      // reading works without an account; your studio needs your wallet
      saved.textContent = ''; saved.appendChild(signinLi('Sign in to see the agents saved to your account and publish them.'));
      pubList.textContent = ''; pubList.appendChild(signinLi('Sign in to see what you published.'));
      onSubmit(() => { say(''); window.SLNET.signIn(); });
      $('[type="submit"]', form).textContent = 'Sign in with your wallet';
      return;
    }
    if (!db || !me) { saved.textContent = ''; saved.appendChild(el('li', 'muted', NEEDS_CLAUDE)); onSubmit(() => say(NEEDS_CLAUDE)); return; }
    if ((await canWrite()) === false) $$('input,button', form).forEach((x) => { x.disabled = true; });
    if (WEB && SL.adoptLocal) await SL.adoptLocal().catch(() => {});
    let mine = [];
    try { const snap = await db.collection(`data/users/${me}/agents`).get(); mine = snap.docs.map((d) => ({ ...d.data(), id: d.id })); } catch (e) { mine = []; }
    let filled = false;
    const draw = () => {
      const cd = NET.creators.get(me) || null;
      if (cd && !filled) { form.elements.handle.value = clean(cd.handle, 24); form.elements.bio.value = clean(cd.bio, 120); filled = true; }
      const { byCreator } = score();
      $$('[data-my-points]').forEach((e) => { e.textContent = String(byCreator.get(me) || 0); });
      const pub = cd && cd.agents ? Object.entries(cd.agents) : [];
      $$('[data-my-count]').forEach((e) => { e.textContent = String(pub.length); });
      const g = cd && NET.groves.get(cd.grove); $$('[data-my-grove]').forEach((e) => { e.textContent = g ? clean(g.name, 32) : 'None'; });
      pubList.textContent = '';
      if (!pub.length) pubList.appendChild(el('li', 'muted', 'Nothing published yet.'));
      pub.forEach(([aid, a]) => {
        const li = el('li'); const img = el('img'); img.src = face(a.avatar); img.alt = ''; li.appendChild(img);
        li.appendChild(el('b', '', clean(a.name, 32)));
        const un = el('button', 'link', 'Unpublish'); un.type = 'button';
        un.addEventListener('click', async () => { un.disabled = true; try { await net.unpublish(aid); toast('Unpublished'); } catch (e) { toast(pubErr(e)); } un.disabled = false; });
        li.appendChild(un); pubList.appendChild(li);
      });
      saved.textContent = '';
      if (!mine.length) { const li = el('li', 'muted'); li.textContent = WEB ? 'No agents in your account yet. Launch one: it is saved here while you are signed in.' : 'No saved agents in your account yet.'; saved.appendChild(li); }
      mine.sort((x, y) => (y.updated || 0) - (x.updated || 0)).forEach((a) => {
        const li = el('li'); const img = el('img'); img.src = face(a.avatar); img.alt = ''; li.appendChild(img);
        li.appendChild(el('b', '', clean(a.name, 32)));
        const isPub = !!(cd && cd.agents && cd.agents[a.id]);
        const b = el('button', isPub ? 'link' : 'btn btn-fill btn-sm', isPub ? 'Update' : 'Publish'); b.type = 'button';
        b.addEventListener('click', async () => {
          say(''); b.disabled = true;
          try { const h = await net.publish(a, form.elements.handle.value.trim()); toast(`Published as @${h}`); } catch (e) { say(pubErr(e)); if (e.needHandle) form.elements.handle.focus(); }
          b.disabled = false;
        });
        li.appendChild(b); saved.appendChild(li);
      });
    };
    onNet(draw);
    // SPORE tips and the holder badge (usesporelink.com): show a wallet on your profile by signing with it
    const tipset = $('[data-tipset]', st);
    if (tipset && WEB && window.SLW && window.SLNET.walletText) {
      tipset.hidden = false;
      const tState = $('[data-tip-state]', tipset), tBtn = $('[data-tip-toggle]', tipset), tErr = $('[data-tip-err]', tipset);
      const tSay = (m) => { tErr.textContent = m || ''; tErr.hidden = !m; };
      const drawTip = () => {
        const cd = NET.creators.get(me) || null;
        const on = hasWallet(cd), ok = on && walletOf(me), bad = on && VERIFIED.get(vkey(me, cd)) === false;
        tBtn.textContent = on ? 'Turn off' : 'Turn on';
        if (ok) { const v = holds(me); tState.textContent = `On. Tips go to ${shortA(cd.wallet)} on Base. ${v ? `It holds ${fmtSpore(v)} SPORE, so the $SPORE holder badge shows next to your handle.` : 'It holds no SPORE right now, so no holder badge shows.'}`; }
        else if (bad) tState.textContent = 'The signature on your profile does not match its wallet, so tips are off. Turn it off, then on again.';
        else if (on) tState.textContent = 'Checking your wallet…';
        else tState.textContent = 'Off. Turn it on to show a wallet on your creator profile: people can tip you SPORE from your agents, and a $SPORE holder badge shows next to your handle while that wallet holds SPORE. Your wallet signs a free message (no transaction), and its address becomes public.';
      };
      onNet(drawTip);
      tBtn.addEventListener('click', async () => {
        tSay(''); tBtn.disabled = true;
        try {
          await mustWrite();
          const m = await myCreator(); if (!m) throw uerr(NEEDS_CLAUDE);
          if (hasWallet(m.data)) {
            const data = { ...m.data, updated: Date.now() }; delete data.wallet; delete data.walletSig;
            await m.ref.set(data); toast('SPORE tips are off');
          } else {
            if (!m.data || !HANDLE.test(clean(m.data.handle, 24))) throw uerr('Save a creator handle first.');
            const addr = window.SLW.address() || await window.SLW.connect();
            const sig = await window.SLW.sign(await window.SLNET.walletText(me, addr));
            if (!(await window.SLNET.verifyWallet(me, addr, sig))) throw uerr('The wallet signature did not check out. Please try again.');
            VERIFIED.set(`${me}|${addr}|${sig}`, true);
            await m.ref.set({ ...m.data, wallet: addr, walletSig: sig, updated: Date.now() });
            toast('SPORE tips are on');
          }
        } catch (e) { if (!(e && e.cancel)) tSay(pubErr(e)); } finally { tBtn.disabled = false; }
      });
    }
    onSubmit(async () => {
      say('');
      const btn = $('[type="submit"]', form); btn.disabled = true;
      try { await net.saveProfile(form.elements.handle.value, form.elements.bio.value); toast('Profile saved'); } catch (e2) { say(pubErr(e2)); } finally { btn.disabled = false; }
    });
  });

  // ---------- Groves ----------
  safe('groves', async () => {
    const list = $('[data-groves]'); if (!list) return;
    gates();
    const form = $('[data-grove-form]'), errEl = $('[data-grove-err]'), del = $('[data-grove-del]'), status = $('[data-grove-status]'), leave = $('[data-grove-leave]');
    const say = (m) => { errEl.textContent = m || ''; errEl.hidden = !m; };
    const onSubmit = hold(form, say);
    const [db, me] = await Promise.all([netReady, uid()]);
    if (!db) { onSubmit(() => say(WEB ? 'The network could not be reached just now. Refresh the page to try again.' : NEEDS_CLAUDE)); return; }
    const w = await canWrite();
    if (w === false) $$('input,button', form).forEach((x) => { x.disabled = true; });
    const setGrove = async (gid) => {
      await mustWrite();
      const m = await myCreator(); if (!m) throw uerr(NEEDS_CLAUDE);
      if (!m.data || !HANDLE.test(clean(m.data.handle, 24))) throw uerr('Set a creator handle on the publish page first.');
      await m.ref.set({ ...m.data, grove: gid, updated: Date.now() });
    };
    let filled = false;
    const draw = () => {
      if (!NET.loaded.creators) return;
      const { byCreator } = score();
      const gs = groveScores(byCreator);
      const cd = me ? NET.creators.get(me) : null;
      const myG = cd && NET.groves.get(cd.grove) ? cd.grove : '';
      list.textContent = '';
      if (!gs.length) { const e = el('div', 'cardx empty'); e.appendChild(el('h3', '', 'No Groves yet.')); e.appendChild(el('p', 'muted', 'Start the first one below.')); list.appendChild(e); }
      gs.forEach((g, i) => {
        const card = el('article', 'gcard');
        card.appendChild(el('span', 'rank', `#${i + 1}`));
        card.appendChild(el('h3', '', g.name || 'Unnamed Grove'));
        card.appendChild(el('p', '', g.about));
        card.appendChild(el('p', 'muted', `Founded by @${handleOf(g.id) || 'someone'} · ${g.members.length} member${g.members.length === 1 ? '' : 's'} · ${g.agents} agent${g.agents === 1 ? '' : 's'}`));
        const foot = el('div', 'gcard-foot'); foot.appendChild(el('span', 'pts', `${g.points} pts`));
        if (myG === g.id) foot.appendChild(el('span', 'tag', 'your Grove'));
        else if (me && w !== false) {
          const j = el('button', 'btn btn-ghost btn-sm', 'Join'); j.type = 'button';
          j.addEventListener('click', async () => { j.disabled = true; try { await setGrove(g.id); toast(`You joined ${g.name}`); } catch (e) { toast(pubErr(e)); } j.disabled = false; });
          foot.appendChild(j);
        } else if (!me && WEB) {
          const j = el('button', 'btn btn-ghost btn-sm', 'Join'); j.type = 'button'; j.title = 'Sign in with your wallet to join';
          j.addEventListener('click', () => window.SLNET.signIn());
          foot.appendChild(j);
        }
        card.appendChild(foot); list.appendChild(card);
      });
      const mineG = me ? NET.groves.get(me) : null;
      if (mineG && !filled) { form.elements.name.value = clean(mineG.name, 32); form.elements.about.value = clean(mineG.about, 140); filled = true; }
      $('[data-grove-h]').textContent = mineG ? 'Your Grove' : 'Start a Grove';
      $('[data-grove-save]').textContent = mineG ? 'Save changes' : 'Start the Grove';
      del.hidden = !mineG || w === false;
      const cur = myG ? NET.groves.get(myG) : null;
      status.textContent = cur ? `You are in ${clean(cur.name, 32)}${myG === me ? ', which you founded' : ''}.` : !me && WEB ? 'Sign in with your wallet to start or join a Grove.' : 'You are not in a Grove.';
      leave.hidden = !cur || w === false;
    };
    onNet(draw);
    onSubmit(async () => {
      say('');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!me) { if (WEB) window.SLNET.signIn(); else say(NEEDS_CLAUDE); return; }
      const btn = $('[data-grove-save]'); btn.disabled = true;
      try {
        const m = await myCreator();
        if (!m.data || !HANDLE.test(clean(m.data.handle, 24))) throw uerr('Set a creator handle on the publish page first.');
        const name = clean(form.elements.name.value, 32), about = clean(form.elements.about.value, 140);
        if (name.length < 2) throw uerr('Give the Grove a name.');
        const exists = [...NET.groves].some(([id, g]) => id !== me && clean(g.name, 32).toLowerCase() === name.toLowerCase());
        if (exists) throw uerr('A Grove with that name exists. Join it, or pick another name.');
        const prev = NET.groves.get(me);
        await db.doc(`groves/${me}`).set({ name, about, at: (prev && prev.at) || Date.now(), updated: Date.now() });
        if ((m.data.grove || '') !== me) await m.ref.set({ ...m.data, grove: me, updated: Date.now() });
        toast(prev ? 'Grove saved' : 'Your Grove is live');
      } catch (e2) { say(pubErr(e2)); } finally { btn.disabled = false; }
    });
    del.addEventListener('click', async () => {
      if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = 'Click again to close it for good'; setTimeout(() => { delete del.dataset.sure; del.textContent = 'Close my Grove'; }, 4000); return; }
      try { await db.doc(`groves/${me}`).delete(); const m = await myCreator(); if (m && m.data && m.data.grove === me) await m.ref.set({ ...m.data, grove: '', updated: Date.now() }); form.reset(); filled = false; toast('Grove closed'); } catch (e) { toast(pubErr(e)); }
    });
    leave.addEventListener('click', async () => { try { await setGrove(''); toast('You left the Grove'); } catch (e) { toast(pubErr(e)); } });
  });

  // ---------- the gateway download ----------
  // A plain (stored) zip of the program's four files, built here because the host serves no .zip files.
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const makeZip = (files) => {
    const enc = new TextEncoder(), now = new Date(), parts = [], central = [];
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    let off = 0;
    files.forEach((f) => {
      const name = enc.encode(f.name), crc = crc32(f.data), n = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, time, 2], [12, date, 2], [14, crc, 4], [18, n, 4], [22, n, 4], [26, name.length, 2], [28, 0, 2]].forEach(([o, v, s]) => (s === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true)));
      const c = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, (3 << 8) | 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, time, 2], [14, date, 2], [16, crc, 4], [20, n, 4], [24, n, 4], [28, name.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, ((f.mode || 0o100644) * 65536) >>> 0, 4], [42, off, 4]].forEach(([o, v, s]) => (s === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true)));
      parts.push(new Uint8Array(h.buffer), name, f.data); central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + n;
    });
    const size = central.reduce((a, p) => a + p.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4]].forEach(([o, v, s]) => (s === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true)));
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' }).arrayBuffer();
  };
  const gatewayZip = async () => {
    const want = [['sporelink.mjs', 'sporelink.mjs', 0o100755], ['package.json', 'package.json'], ['README.md', 'README.md'], ['LICENSE.txt', 'LICENSE']];
    const files = await Promise.all(want.map(async ([src, name, mode]) => {
      const r = await fetch(`${ROOT}assets/cli/${src}`); if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return { name: `sporelink-gateway/${name}`, data: new Uint8Array(await r.arrayBuffer()), mode };
    }));
    return makeZip(files);
  };
  window.SL.gatewayZip = gatewayZip;

  safe('download', () => {
    const btns = $$('[data-dl-cli]'); if (!btns.length) return;
    let zip = null, dl = null;
    const zipP = gatewayZip().then((b) => { zip = b; return b; }).catch(() => null);
    use('downloads').then((d) => { dl = d; });
    btns.forEach((b) => b.addEventListener('click', async () => {
      const d = dl || (await use('downloads'));
      const data = zip || (await zipP);
      if (!data) { toast('The download could not be prepared. Use “Read the source” and save it as sporelink.mjs.'); return; }
      if (!d) {
        // A normal website (usesporelink.com): let the browser save the zip.
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([data], { type: 'application/zip' }));
        a.download = 'sporelink-gateway.zip';
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        toast('Downloading sporelink-gateway.zip');
        return;
      }
      try { const r = await d.save({ filename: 'sporelink-gateway.zip', data: data.slice(0) }); if (r && r.status === 'saved') toast('Saved sporelink-gateway.zip'); }
      catch (e) { if (e && e.code === 'declined') return; toast(e && e.code === 'rate_limited' ? 'One moment, then try again.' : 'Could not save the file here. Use “Read the source” instead.'); }
    }));
  });

  // ---------- desktop app: install, icon, gateway panel ----------
  // On usesporelink.com the site installs from the browser itself (manifest.webmanifest): Chrome and Edge
  // offer a one-click prompt (caught early in the page head as window.slInstall), Safari and phones
  // have their own menu steps, which the button shows.
  const webInstall = () => {
    const btns = $$('[data-install-app]'), notes = $$('[data-install-note]');
    const ua = navigator.userAgent;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    const firefox = /Firefox\//.test(ua);
    const safari = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|CriOS|FxiOS|EdgiOS|Edg\//.test(ua);
    const note = (t) => notes.forEach((n) => { n.textContent = t; });
    const READY = 'Installs in one click, with its own window and icon.';
    const how = () => (ios ? 'On iPhone and iPad: tap Share, then Add to Home Screen.'
      : safari ? 'In Safari: choose File, then Add to Dock.'
        : firefox ? 'Firefox cannot install sites as apps. Open this page in Chrome, Edge or Safari.'
          : android ? 'Open the browser menu and choose Install app or Add to Home screen.'
            : 'Use the install icon at the right of the address bar, or Install Sporelink in the browser menu. If neither is there, it is probably installed already.');
    if (standalone) { btns.forEach((b) => { b.disabled = true; b.textContent = 'Installed'; }); note('You are in the Sporelink app.'); return; }
    if (window.slInstall) note(READY); else if (ios || safari || firefox) note(how());
    document.addEventListener('sl-install', () => note(READY));
    addEventListener('appinstalled', () => { window.slInstall = null; note('Sporelink is installed. Open it from your apps.'); toast('Sporelink is installed'); });
    btns.forEach((b) => b.addEventListener('click', async () => {
      const e = window.slInstall;
      if (!e) { note(how()); toast(how()); return; }
      window.slInstall = null;
      try {
        await e.prompt();
        const c = await e.userChoice;
        if (c && c.outcome === 'accepted') toast('Installing Sporelink as an app');
        else note('Not installed. You can install it later from this button or the browser menu.');
      } catch (er) { note(how()); toast(how()); }
    }));
  };

  safe('desktop', async () => {
    if (WEB) { webInstall(); return; }
    const installBtns = $$('[data-install-app]'), panel = $('[data-gw-panel]');
    const desktop = await use('desktop');
    const notes = $$('[data-install-note]');
    if (desktop && desktop.fs) { inApp(desktop); return; }
    const state = desktop && desktop.install ? await desktop.install.state().catch(() => 'unavailable') : 'unavailable';
    installBtns.forEach((b) => {
      if (state === 'installed' && desktop.install.open) { b.textContent = 'Open app'; b.addEventListener('click', () => desktop.install.open().catch(() => {})); }
      else if (state === 'available') b.addEventListener('click', () => desktop.install.request().then((r) => { if (r === 'installed') toast('Installing Sporelink as an app'); }).catch(() => toast('Could not install from here.')));
      else { b.disabled = true; b.title = 'Open this page in the Claude desktop app to install it'; }
    });
    if (state === 'installed') notes.forEach((n) => { n.textContent = 'Sporelink is installed on this computer. Open it from your apps.'; });
    else if (state !== 'available') notes.forEach((n) => { n.textContent = 'Installing works in the Claude desktop app on macOS, Windows and Linux. Open this page there to install it.'; });
  });

  function inApp(desktop) {
    // app icon: the Sporelink mark on a teal tile
    try {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
      x.fillStyle = '#0f2a27'; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, 256, 256, 56); else x.rect(0, 0, 256, 256); x.fill();
      const img = new Image();
      img.onload = () => { try { x.drawImage(img, 28, 28, 200, 200); desktop.app.dock.setIcon(c.toDataURL('image/png')).catch(() => {}); } catch (e) { /* stock icon */ } };
      img.src = `${ROOT}assets/art/m-bandana.webp`;
    } catch (e) { /* the app keeps a stock icon */ }
    $$('[data-install-app]').forEach((b) => { b.hidden = true; });
    $$('[data-install-note]').forEach((n) => { n.textContent = 'You are in the Sporelink app.'; });
    const panel = $('[data-gw-panel]'); if (!panel) return;
    $('[data-gw-off]', panel).hidden = true; $('[data-gw-on]', panel).hidden = false;
    const logEl = $('[data-gw-log]', panel), statusEl = $('[data-gw-status]', panel), keysEl = $('[data-gw-keys]', panel), usageEl = $('[data-gw-usage]', panel), urlEl = $('[data-gw-url]', panel);
    const log = (t) => { logEl.textContent = (logEl.textContent + (logEl.textContent ? '\n' : '') + t).split('\n').slice(-60).join('\n'); logEl.scrollTop = logEl.scrollHeight; };
    let NODE = null, CLI = null, DIR = null, busy = false;
    const q = (p) => `"${String(p).replace(/"/g, '')}"`;
    const exec = (cmd, o = {}) => desktop.childProcess.exec(cmd, { timeout: 30000, ...o });
    const findNode = async () => {
      if (NODE) return NODE;
      const win = (await desktop.os.platform()) === 'win32';
      const tries = win ? ['node'] : ['node', '/opt/homebrew/bin/node', '/usr/local/bin/node', '/usr/bin/node'];
      for (const n of tries) { try { const r = await exec(`${n === 'node' ? n : q(n)} --version`, { timeout: 8000 }); if (r.code === 0 && /^v\d+/.test(r.stdout.trim())) { NODE = n === 'node' ? 'node' : q(n); return NODE; } } catch (e) { /* next */ } }
      if (!win) { try { const r = await exec('"${SHELL:-/bin/zsh}" -lic "command -v node"', { timeout: 10000 }); const p = (r.stdout.trim().split('\n').pop() || '').trim(); if (p.startsWith('/')) { NODE = q(p); return NODE; } } catch (e) { /* none */ } }
      return null;
    };
    const paths = async () => { if (CLI) return; const home = await desktop.os.homedir(); DIR = `${home}/.sporelink/bin`; CLI = `${DIR}/sporelink.mjs`; };
    const run = async (args, o) => { await paths(); const n = await findNode(); if (!n) throw uerr('Node.js 18 or newer was not found. Install it from nodejs.org, then press Check.'); return exec(`${n} ${q(CLI)} ${args}`, o); };
    const step = async (fn) => { if (busy) return; busy = true; panel.classList.add('busy'); try { await fn(); } catch (e) { log(`error: ${e && e.message ? e.message : e}`); } finally { busy = false; panel.classList.remove('busy'); } };
    const refresh = async () => {
      await paths();
      const n = await findNode();
      if (!n) { statusEl.textContent = 'Node.js 18 or newer was not found on this computer. Install it from nodejs.org, then press Check.'; return; }
      const ver = (await exec(`${n} --version`)).stdout.trim();
      if (!(await desktop.fs.exists(CLI))) { statusEl.textContent = `Node.js ${ver} found. The gateway program is not installed yet: press “Install or update the program”.`; return; }
      const r = await run('status --json');
      let s = null; try { s = JSON.parse(r.stdout); } catch (e) { log(r.stderr || r.stdout); }
      if (!s) return;
      urlEl.textContent = s.url;
      statusEl.textContent = `Gateway v${s.version} · ${s.running ? 'running' : 'stopped'} · ${s.hasKey ? (s.openrouter && s.openrouter.ok ? `OpenRouter key accepted${typeof s.openrouter.usage === 'number' ? `, $${s.openrouter.usage.toFixed(2)} used` : ''}` : 'OpenRouter key not accepted') : 'no OpenRouter key yet'} · route ${s.route}${s.private ? ', private' : ''} · Node.js ${ver}`;
      const k = await run('keys --json'); let keys = []; try { keys = JSON.parse(k.stdout); } catch (e) { keys = []; }
      keysEl.textContent = '';
      if (!keys.length) keysEl.appendChild(el('li', 'muted', 'No keys yet.'));
      keys.forEach((key) => {
        const li = el('li'); li.appendChild(el('b', '', clean(key.name, 40)));
        li.appendChild(el('span', 'muted', `${key.budget ? `$${(+key.spentToday || 0).toFixed(2)} of $${(+key.budget).toFixed(2)} today` : `$${(+key.spentToday || 0).toFixed(2)} today`}${key.private ? ' · private' : ''}${key.route ? ` · ${clean(key.route, 12)}` : ''}`));
        const cp = el('button', 'link', 'Copy key'); cp.type = 'button'; cp.addEventListener('click', () => navigator.clipboard.writeText(String(key.key || '')).then(() => toast('Key copied'), () => toast('Could not copy')));
        const rm = el('button', 'link lx-del', 'Remove'); rm.type = 'button';
        rm.addEventListener('click', () => step(async () => { if (!rm.dataset.sure) { rm.dataset.sure = '1'; rm.textContent = 'Click again to remove'; setTimeout(() => { delete rm.dataset.sure; rm.textContent = 'Remove'; }, 4000); return; } const r2 = await run(`keys rm ${key.name}`); log((r2.stdout || r2.stderr).trim()); await refresh(); }));
        li.append(cp, rm); keysEl.appendChild(li);
      });
      const u2 = await run('usage --json --days 7'); let rows = []; try { rows = JSON.parse(u2.stdout); } catch (e) { rows = []; }
      const cost = rows.reduce((a, r2) => a + (+r2.cost || 0), 0);
      usageEl.textContent = rows.length ? `${rows.length} request${rows.length === 1 ? '' : 's'} · $${cost.toFixed(4)} · ${[...new Set(rows.map((r2) => r2.model).filter(Boolean))].slice(0, 4).join(', ')}` : 'No requests yet.';
    };
    const actions = {
      check: () => step(refresh),
      install: () => step(async () => {
        await paths();
        const res = await fetch(`${ROOT}assets/cli/sporelink.mjs`); if (!res.ok) throw uerr(`could not load the program (HTTP ${res.status})`);
        const text = await res.text();
        await desktop.fs.mkdir(DIR, { recursive: true });
        await desktop.fs.writeFile(CLI, text, 'utf8');
        log(`installed ${CLI} (${(text.length / 1024).toFixed(0)} KB)`); await refresh();
      }),
      start: () => step(async () => { const r = await run('start --detach', { timeout: 20000 }); log((r.stdout + r.stderr).trim()); await refresh(); }),
      stop: () => step(async () => { const r = await run('stop', { timeout: 15000 }); log((r.stdout + r.stderr).trim()); await refresh(); }),
    };
    $$('[data-gw]', panel).forEach((b) => b.addEventListener('click', () => actions[b.dataset.gw] && actions[b.dataset.gw]()));
    $('[data-gw-login]', panel).addEventListener('submit', (e) => {
      e.preventDefault(); const inp = $('#gw-key', panel); const key = inp.value.trim(); if (!key) return;
      step(async () => { const r = await run('login --stdin', { input: key + '\n', timeout: 30000 }); inp.value = ''; log((r.stdout + r.stderr).replaceAll(key, '•••').trim()); await refresh(); });
    });
    $('[data-gw-add]', panel).addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; const name = f.elements.name.value.trim(); const b = f.elements.budget.value.trim();
      if (!/^[\w.-]{1,40}$/.test(name)) { log('A key name is letters, numbers, dot, dash or underscore.'); return; }
      if (b && !(+b >= 0)) { log('The budget is a number of dollars per day.'); return; }
      step(async () => { const r = await run(`keys add ${name}${b ? ` --budget ${+b}` : ''}`); log((r.stdout + r.stderr).trim()); f.reset(); await refresh(); });
    });
    desktop.permissions.state('full-access').then((s) => { if (s === 'granted') step(refresh); else statusEl.textContent = 'Press Check. The app asks once for full access, so it can run the gateway program on this computer.'; }).catch(() => {});
  }
})();
