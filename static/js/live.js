/* Sporelink live features: Claude chat, the agent launcher, update sign-ups and forms.
   They run on the artifact runtime (window.claude.use) when the page is opened in Claude.
   On usesporelink.com the answers come from ai.js (the visitor's OpenRouter account) and the
   network and accounts from sbnet.js (Supabase, with wallet sign-in).
   Nothing here is simulated: if a capability is missing, the page says so. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ROOT = document.body.dataset.root || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toast = (m) => (window.slToast ? window.slToast(m) : null);
  const safe = (name, fn) => { try { fn(); } catch (e) { console.warn('[sporelink live]', name, e); } };
  const local = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };

  // ---------- capabilities ----------
  const runtime = typeof window.claude === 'object' && window.claude && typeof window.claude.use === 'function';
  const caps = {};
  const use = (name, ms = 20000) => {
    // On usesporelink.com there is no Claude runtime: the chat and agents use ai.js (OpenRouter) when
    // connected, and the network uses sbnet.js (Supabase): db for everyone, user once signed in.
    if (!runtime) {
      if (name === 'sample') return Promise.resolve(window.SLAI && window.SLAI.ready() ? window.SLAI.sample : null);
      const N = window.SLNET;
      if (N && name === 'db') return N.db();
      if (N && name === 'user') return N.user();
      if (N && name === 'room') return N.room();
      return Promise.resolve(null);
    }
    if (!caps[name]) {
      caps[name] = Promise.race([Promise.resolve(window.claude.use(name)).catch(() => null), new Promise((r) => setTimeout(() => r(null), ms))])
        .then((v) => { if (!v) delete caps[name]; return v; });
    }
    return caps[name];
  };
  let uidP = null;
  const uid = () => {
    if (!uidP) uidP = use('user').then(async (u) => { if (!u) return null; try { return await u.id(); } catch (e) { return null; } }).then((v) => { if (!v) uidP = null; return v; });
    return uidP;
  };
  const store = async () => { const [db, id] = await Promise.all([use('db'), uid()]); return db && id ? { db, id } : null; };
  const why = (e) => {
    if (e && e.user && !runtime) return e.message; // the network on usesporelink.com explains itself
    const c = e && (e.code || e.name) ? String(e.code || e.name) : '';
    if (/permission|denied|forbidden|not_allowed|unauth|not.?found/i.test(c + ' ' + (e && e.message))) return 'Your link to this page is view-only. Saving needs contributor access: ask the person who shared it with you.';
    return `Could not save${c ? ` (${c})` : ''}. Please try again.`;
  };
  const NEEDS_CLAUDE = !runtime && window.SLNET ? 'Sign in with your wallet to do this: press Connect wallet at the top, then Sign in.' : 'This works inside Claude: open the page on claude.ai while signed in.';
  const today = () => new Date().toISOString().slice(0, 10);
  // usesporelink.com: once you sign in with your wallet, agents kept in this browser move into your account
  const adoptLocal = async () => {
    if (runtime) return 0;
    const s = await store(); if (!s) return 0;
    const all = local.get('sl-agents') || {};
    let n = 0;
    for (const [id, a] of Object.entries(all)) {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || !a || typeof a !== 'object') continue;
      const ref = s.db.doc(`data/users/${s.id}/agents/${id}`);
      try {
        const cur = await ref.get();
        if (!cur.exists || (cur.data().updated || 0) < (a.updated || 0)) await ref.set(a);
        delete all[id]; n++;
      } catch (e) { break; }
    }
    local.set('sl-agents', all);
    return n;
  };
  // shared with net.js (the live network), which loads after this file
  window.SL = { $, $$, ROOT, use, uid, store, toast, why, local, NEEDS_CLAUDE, today, reduce, runtime, adoptLocal };
  // where answers come from: Claude in the artifact, or the visitor's OpenRouter account on usesporelink.com
  const viaOR = () => !runtime && !!window.SLAI;
  const onWeb = viaOR; // usesporelink.com, where there is no Claude runtime
  if (onWeb()) {
    $$('[data-waitlist]').forEach((b) => { b.textContent = 'Follow @usesporelink on X for updates'; });
    $$('.web-only').forEach((e) => { e.hidden = false; });
  }
  const brain = (tier, names) => (viaOR() ? window.SLAI.label(tier) : `Claude · ${names[tier] || names.default || ''}`);
  window.SL.brain = brain;

  // ---------- updates sign-up dialog ----------
  safe('waitlist', () => {
    const dlg = $('[data-wl-dlg]'); if (!dlg) return;
    const form = $('[data-wl-form]', dlg), done = $('[data-wl-done]', dlg), err = $('[data-wl-err]', dlg), list = $('[data-wl-list]', dlg);
    const NAMES = Object.fromEntries($$('[name="lists"]', form).map((c) => [c.value, c.parentElement.textContent.trim()]));
    const say = (m) => { err.textContent = m || ''; err.hidden = !m; };
    let cur = null;
    const showDone = (d) => {
      form.hidden = true; done.hidden = false;
      list.textContent = (d.lists || []).map((k) => NAMES[k] || k).join(', ') || 'nothing yet';
      $('[data-wl-email]', dlg).textContent = d.email || '';
    };
    const open = async (want) => {
      say(''); form.hidden = false; done.hidden = true;
      $$('[name="lists"]', form).forEach((c) => { c.checked = want.includes(c.value); });
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      const s = await store();
      if (!s) return;
      try {
        const snap = await s.db.doc(`waitlist/${s.id}`).get();
        if (snap.exists) {
          cur = snap.data();
          $('[name="email"]', form).value = cur.email || '';
          const missing = want.filter((w) => !(cur.lists || []).includes(w));
          if (!missing.length) showDone(cur);
          else $$('[name="lists"]', form).forEach((c) => { c.checked = c.checked || (cur.lists || []).includes(c.value); });
        }
      } catch (e) { /* reading is optional */ }
    };
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-waitlist]'); if (!b) return;
      e.preventDefault();
      if (onWeb()) { window.open('https://x.com/usesporelink', '_blank', 'noopener'); return; } // no email list on the website
      open((b.dataset.waitlist || 'features').split(' '));
    });
    $$('[data-wl-close]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); say('');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const lists = $$('[name="lists"]:checked', form).map((c) => c.value);
      if (!lists.length) { say('Tick at least one thing to hear about.'); return; }
      const btn = $('[type="submit"]', form); btn.disabled = true; const old = btn.textContent; btn.textContent = 'Saving…';
      try {
        const s = await store();
        if (!s) { say(NEEDS_CLAUDE); return; }
        const data = { email: $('[name="email"]', form).value.trim().slice(0, 200), lists, at: Date.now() };
        await s.db.doc(`waitlist/${s.id}`).set(data);
        cur = data; showDone(data); toast('Subscribed to Sporelink updates');
      } catch (e2) { say(why(e2)); } finally { btn.disabled = false; btn.textContent = old; }
    });
    $('[data-wl-edit]', dlg).addEventListener('click', () => { form.hidden = false; done.hidden = true; });
    $('[data-wl-leave]', dlg).addEventListener('click', async () => {
      say('');
      try { const s = await store(); if (!s) { say(NEEDS_CLAUDE); return; } await s.db.doc(`waitlist/${s.id}`).delete(); cur = null; form.reset(); form.hidden = false; done.hidden = true; toast('Unsubscribed. Your email was deleted.'); } catch (e) { say(why(e)); }
    });
  });

  // ---------- forms saved to the database (ecosystem submissions) ----------
  safe('forms', () => {
    const PATHS = { eco: 'projects' };
    $$('form[data-form]').forEach(async (f) => {
      const col = PATHS[f.dataset.form]; if (!col) return;
      const done = $('[data-done]', f.parentElement), undo = done && $('[data-undo]', done);
      const err = document.createElement('p'); err.className = 'lx-err'; err.setAttribute('role', 'alert'); err.hidden = true; f.appendChild(err);
      const say = (m) => { err.textContent = m || ''; err.hidden = !m; };
      const show = (d) => { f.hidden = true; if (done) { done.hidden = false; const ec = $('[data-echo]', done); if (ec) ec.textContent = d.email || ''; } };
      const web = onWeb();
      if (web) {
        // On the website, a submission is a public GitHub issue: no email asked, the GitHub account is the contact.
        const em = f.elements.email; if (em) { em.required = false; em.closest('label').hidden = true; }
        const fine = $('.fine', f); if (fine) fine.textContent = 'Opens a GitHub issue in usesporelink/Sporelink with these details, for you to send from your GitHub account. Issues are public, so the team replies there.';
        $('[type="submit"]', f).textContent = 'Submit on GitHub';
      }
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); say('');
        if (!f.checkValidity()) { f.reportValidity(); return; }
        if (web) {
          const d = Object.fromEntries([...new FormData(f).entries()].map(([k, v]) => [k, String(v).trim().slice(0, 300)]));
          const q = new URLSearchParams({ title: `Project: ${d.name}`, body: `**Project:** ${d.name}\n**Category:** ${d.cat}\n**Link:** ${d.url}\n\nSubmitted from usesporelink.com/ecosystem.html. Tell us in a line or two what it does.` });
          window.open(`https://github.com/usesporelink/Sporelink/issues/new?${q}`, '_blank', 'noopener');
          say(''); toast('Opened a GitHub issue. Send it there to submit your project.');
          return;
        }
        const btn = $('[type="submit"]', f); btn.disabled = true;
        try {
          const s = await store();
          if (!s) { say(NEEDS_CLAUDE); return; }
          const data = { ...Object.fromEntries([...new FormData(f).entries()].map(([k, v]) => [k, String(v).slice(0, 1000)])), at: Date.now() };
          await s.db.doc(`${col}/${s.id}`).set(data);
          show(data); toast('Saved');
        } catch (e2) { say(why(e2)); } finally { btn.disabled = false; }
      });
      if (undo) undo.addEventListener('click', async () => {
        try { const s = await store(); if (s) await s.db.doc(`${col}/${s.id}`).delete(); f.reset(); f.hidden = false; done.hidden = true; toast('Your submission was deleted'); } catch (e) { toast(why(e)); }
      });
      const s = await store(); if (!s) return;
      try { const snap = await s.db.doc(`${col}/${s.id}`).get(); if (snap.exists) { const d = snap.data(); Object.entries(d).forEach(([k, v]) => { const el = f.elements[k]; if (el && typeof v === 'string') el.value = v; }); show(d); } } catch (e) { /* optional */ }
    });
  });

  // ---------- streaming text into an element ----------
  const errText = (e) => {
    const c = e && e.code;
    if (typeof c === 'string' && c.startsWith('or_')) return e.message;
    if (c === 'not_granted') return 'This page is not allowed to use Claude. Allow it when Claude asks, then try again.';
    if (c === 'rate_limited') return 'Claude is busy for this page right now. Wait a minute, then try again.';
    if (e && e.name === 'AbortError') return 'Stopped.';
    return viaOR() ? 'The AI could not answer just now. Please try again.' : 'Claude could not answer just now. Please try again.';
  };
  window.SL.errText = errText;

  // ---------- chat ----------
  safe('chat', () => {
    const box = $('[data-chat]'); if (!box) return;
    const form = $('[data-chat-form]', box), ta = $('textarea', form), log = $('[data-chat-log]', box), hello = $('.hello', box), conv = $('.conv', box), state = $('[data-chat-state]', box), hint = $('[data-chat-hint]', box);
    const SYS = 'You are the chat on the Sporelink website, running on the visitor\'s own Claude. Answer helpfully and concisely (under 160 words unless they ask for more), in plain text without Markdown headings or tables, and in the language they write in. Facts about Sporelink, all live today: (1) the agent launcher, where anyone builds a Claude agent from a template, saves it privately to their Claude account and runs it; (2) the agent network, where creators publish agents and anyone with the page open can run them with their own Claude, with a live count of who is online; (3) Spore Points, a leaderboard point a creator earns once a day for each other person who runs one of their agents (points have no cash value and are not a token), and Groves, teams that pool points; (4) the Sporelink Gateway, a free MIT-licensed Node.js program you download and run on your own computer: it serves OpenAI- and Anthropic-compatible APIs on localhost:8377 and routes requests to about 300 models through OpenRouter using your own OpenRouter key, with per-app keys, daily budgets, routing by price, speed or latency, and a private mode that only uses providers that keep no data; (5) live model prices from OpenRouter and live Base and USDC figures from public RPC (Sporelink is built on Base; SPORE, the Sporelink token, is live on Base and its only official contract address is 0x3e39Be8AAFf44444ED9866e68ae9012cbd4dCCCC); (6) a desktop app, installed from the Claude desktop app, with a control panel for the gateway. Sporelink sells nothing, takes no fee, has no token and handles no money. Never invent figures or features.';
    let msgs = [], busy = false, ctrl = null;
    const add = (cls, text) => { const el = document.createElement('div'); el.className = cls; el.textContent = text; log.appendChild(el); conv.scrollTop = conv.scrollHeight; return el; };
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
    ta.addEventListener('input', grow);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    const chip = $('.chips span', form);
    const drawState = () => {
      if (runtime) return;
      if (viaOR()) {
        const on = window.SLAI.ready();
        state.textContent = on ? 'Live' : 'Connect';
        if (chip && chip.isConnected && !$('[data-ai-open]', form)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chipbtn'; b.dataset.aiOpen = ''; chip.replaceWith(b); }
        const b = $('[data-ai-open]', form); if (b) { b.textContent = on ? window.SLAI.label('default').replace(' · OpenRouter', '') : 'AI settings'; b.title = 'Choose the model or connect OpenRouter'; }
        hint.textContent = on ? `Ask anything. Answers come from ${window.SLAI.label('default').replace(' · OpenRouter', '')} through your OpenRouter account.` : 'Ask anything. On this website the chat runs through your own OpenRouter account: connect it once, free models cost nothing.';
        ta.placeholder = on ? 'Message' : 'Message (connect OpenRouter first)';
      } else { state.textContent = 'Offline'; hint.textContent = NEEDS_CLAUDE.replace('This works', 'Chat works'); }
    };
    drawState();
    document.addEventListener('sl-ai', drawState);
    const send = async (text) => {
      text = text.trim(); if (!text || busy) return;
      const sample = await use('sample');
      hello.hidden = true; conv.hidden = false;
      add('bub', text);
      if (!sample) {
        if (viaOR()) { add('ansm muted', 'Connect OpenRouter to get an answer here. Free models cost nothing.'); window.SLAI.open(); }
        else add('ansm muted', NEEDS_CLAUDE.replace('This works', 'Chat works'));
        return;
      }
      busy = true; state.textContent = 'Thinking…';
      msgs.push({ role: 'user', content: text });
      while (msgs.length > 14) msgs.splice(0, 2);
      const sys = viaOR() ? SYS.replace("running on the visitor's own Claude", 'running on usesporelink.com through the visitor\'s own OpenRouter account (inside Claude it runs on their own Claude)').replace('anyone with the page open can run them with their own Claude', 'anyone can run them, on usesporelink.com through their own OpenRouter account (creators sign in with a crypto wallet to publish; the wallet only signs a free message)').replace('a desktop app, installed from the Claude desktop app, with a control panel for the gateway', 'the site installs as an app from Chrome, Edge or Safari, or to a phone home screen (installed from the Claude desktop app it also gets a control panel for the gateway)') : SYS;
      const input = msgs.map((m, i) => (i === 0 ? { role: 'user', content: `${sys}\n\nVisitor: ${m.content}` } : m));
      const ans = add('ansm', '…');
      ctrl = new AbortController();
      try {
        const r = await sample(input, { onText: ({ text: t }) => { ans.textContent = t; conv.scrollTop = conv.scrollHeight; }, signal: ctrl.signal, cache: false, modelTier: 'default' });
        ans.textContent = r.text + (r.truncated ? ' …' : '');
        msgs.push({ role: 'assistant', content: r.text });
        const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = r.label ? `${r.label} · live` : 'Claude · live'; ans.appendChild(meta);
      } catch (e) {
        msgs.pop(); ans.textContent = (e && e.text ? e.text + '\n\n' : '') + errText(e); ans.classList.add('muted');
      } finally { busy = false; state.textContent = 'Live'; drawState(); conv.scrollTop = conv.scrollHeight; }
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); if (busy) return; const t = ta.value; ta.value = ''; grow(); send(t); }); // while it answers, keep what is typed
    $$('[data-chat-q]', box).forEach((b) => b.addEventListener('click', () => send(b.textContent)));
  });

  // ---------- agent launcher ----------
  safe('agent', () => {
    const root = $('[data-agent]'); if (!root) return;
    const D = JSON.parse($('script[data-lx]', root).textContent);
    const f = (n) => root.querySelector(`.lx-main [name="${n}"]`);
    const picked = (n) => root.querySelector(`.lx-main [name="${n}"]:checked`);
    const out = (k) => $$(`[data-out="${k}"]`, root);
    const put = (k, v) => out(k).forEach((e) => { e.textContent = v; });
    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
    const rid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const panes = $$('.lx-pane', root), tabs = $$('.lx-tabs [data-step]', root);
    const prev = $('[data-prev]', root), next = $('[data-next]', root), go = $('[data-go-launch]', root), errEl = $('.lx-err', root), nav = $('.lx-nav', root);
    const con = $('[data-console]', root), output = $('[data-output]', con), ask = $('[data-ask]', con), askTa = $('textarea', ask), runB = $('[data-run]', con), stopB = $('[data-stop]', con);
    const hist = $('[data-hist]', con), histList = $('[data-hist-list]', con), mine = $('[data-mine]', root), mineList = $('[data-mine-list]', root);
    let step = 0, tpl = 'scout', agent = null, agents = {}, where = null, busy = false, ctrl = null, pubAs = null;
    const WORDS = { short: 120, medium: 300, long: 700 };
    const face = (k) => { const i = root.querySelector(`[name="avatar"][value="${k}"] + img`); return i ? i.currentSrc || i.src : ''; };

    const err = (m) => { errEl.textContent = m || ''; errEl.hidden = !m; };
    const read = () => ({
      name: slug(f('name').value) || 'my-agent', job: f('job').value.trim().slice(0, 600), avatar: (picked('avatar') || {}).value || 'red',
      tier: (picked('tier') || {}).value || 'default', style: f('style').value, tone: f('tone').value, limit: +f('limit').value, length: f('length').value,
      unsure: f('unsure').checked, tpl,
    });
    const usedToday = (a) => (a && a.day === today() ? a.used || 0 : 0);
    const render = () => {
      const s = agent && !root.classList.contains('editing') ? agent : read();
      put('name', s.name); put('tpl', (D.tpls[s.tpl] || D.tpls.custom).label); put('job', s.job || 'No job description yet.');
      const src = face(s.avatar); if (src) out('img').forEach((e) => { e.src = src; });
      put('brain', brain(s.tier, D.tiers)); put('styler', `${D.styles[s.style]}, ${D.tones[s.tone].toLowerCase()}`); put('lengthr', D.lengths[s.length]);
      put('limit', s.limit); put('limitr', `${s.limit} run${s.limit === 1 ? '' : 's'} a day`);
      const used = usedToday(agent);
      put('used', `${used} of ${s.limit} run${s.limit === 1 ? '' : 's'}`);
      out('meter').forEach((e) => { e.style.width = `${Math.min(100, (used / s.limit) * 100)}%`; });
      put('savedin', agent ? (agent._where === 'account' ? (runtime ? 'Your Claude account, private' : 'Your Sporelink account, private') : 'This browser only') : 'Not saved yet');
    };
    const status = (t) => out('status').forEach((e) => { e.lastChild.textContent = t; });
    const show = (i) => {
      step = i;
      panes.forEach((p, j) => { p.hidden = j !== i; });
      tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.classList.toggle('done', j < i); });
      prev.hidden = i === 0; next.hidden = i === panes.length - 1; go.hidden = i !== panes.length - 1;
      err('');
      if (i === panes.length - 1) whereText();
    };
    const check = (i) => {
      if (i === 0 && !slug(f('name').value)) return 'Give your agent a name first.';
      if (i === 0 && f('job').value.trim().length < 8) return 'Describe its job in a sentence, so it knows what to do.';
      return '';
    };
    const toStep = (i) => { for (let j = step; j < i; j++) { const m = check(j); if (m) { show(j); err(m); return; } } show(i); };
    const apply = (k) => {
      const t = D.tpls[k]; if (!t) return; tpl = k;
      $$('.lx-tpl [data-tpl]', root).forEach((b) => b.classList.toggle('on', b.dataset.tpl === k));
      f('name').value = t.name; f('job').value = t.job; f('task').value = t.task;
      const a = root.querySelector(`[name="avatar"][value="${t.avatar}"]`); if (a) a.checked = true;
      const r = root.querySelector(`[name="tier"][value="${t.tier}"]`); if (r) r.checked = true;
      f('style').value = t.style; f('tone').value = t.tone; f('limit').value = t.limit; f('length').value = t.length;
      render();
    };
    const fill = (a) => {
      tpl = a.tpl || 'custom';
      f('name').value = a.name; f('job').value = a.job;
      const av = root.querySelector(`[name="avatar"][value="${a.avatar}"]`); if (av) av.checked = true;
      const r = root.querySelector(`[name="tier"][value="${a.tier}"]`); if (r) r.checked = true;
      f('style').value = a.style; f('tone').value = a.tone; f('limit').value = a.limit; f('length').value = a.length; f('unsure').checked = !!a.unsure;
      $$('.lx-tpl [data-tpl]', root).forEach((b) => b.classList.toggle('on', b.dataset.tpl === tpl));
    };
    const lock = (on) => $$('input,select,textarea', $('.lx-main', root)).forEach((e) => { if (!con.contains(e)) e.disabled = on; });

    // where agents are kept: the person's private space in the database, else this browser
    const whereP = (async () => { const s = await store(); where = s ? 'account' : 'browser'; return s; })();
    const whereText = async () => {
      put('where', 'Checking…');
      await whereP;
      put('where', where === 'account' ? (runtime ? 'Your Claude account, in a private space only you can open.' : 'Your Sporelink account, signed in with your wallet, in a private space only you can open. Agents run through your own OpenRouter account.') : viaOR() ? (window.SLNET ? 'This browser only, until you sign in with your wallet: then your agents are kept in your Sporelink account and you can publish them. They run through your own OpenRouter account.' : 'This browser only. Agents you make on usesporelink.com are kept on this device and run through your own OpenRouter account.') : 'This browser only, because Claude is not available on this page right now. Open it on claude.ai while signed in to save agents to your account.');
    };
    const LKEY = 'sl-agents';
    const save = async (a) => {
      const s = await whereP;
      const clean = { ...a }; delete clean._where; delete clean.id;
      if (s) {
        try {
          await s.db.doc(`data/users/${s.id}/agents/${a.id}`).set(clean); a._where = 'account';
          const all = local.get(LKEY) || {}; if (all[a.id]) { delete all[a.id]; local.set(LKEY, all); } // now kept in the account
          return;
        } catch (e) { console.warn('agent save', e); put('where', runtime ? 'This browser only: your link to this page is view-only, so agents cannot be saved to your Claude account.' : `This browser only: ${why(e)}`); }
      }
      const all = local.get(LKEY) || {}; all[a.id] = clean;
      if (!local.set(LKEY, all)) throw new Error('nowhere');
      a._where = 'browser';
    };
    const remove = async (a) => {
      if (a._where === 'account') { const s = await whereP; if (s) await s.db.doc(`data/users/${s.id}/agents/${a.id}`).delete(); }
      else { const all = local.get(LKEY) || {}; delete all[a.id]; local.set(LKEY, all); }
    };
    const loadAll = async () => {
      const s = await whereP;
      if (s && !runtime) await adoptLocal().catch(() => {});
      const found = {};
      Object.entries(local.get(LKEY) || {}).forEach(([id, a]) => { found[id] = { ...a, id, _where: 'browser' }; });
      if (s) {
        try { const snap = await s.db.collection(`data/users/${s.id}/agents`).get(); snap.docs.forEach((d) => { found[d.id] = { ...d.data(), id: d.id, _where: 'account' }; }); } catch (e) { /* nothing saved yet */ }
      }
      agents = found; drawMine();
    };
    const drawMine = () => {
      const list = Object.values(agents).sort((a, b) => (b.updated || 0) - (a.updated || 0));
      mine.hidden = !list.length;
      mineList.textContent = '';
      list.forEach((a) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'chipb' + (agent && agent.id === a.id ? ' on' : '');
        const im = document.createElement('img'); im.src = face(a.avatar); im.alt = ''; b.appendChild(im);
        b.appendChild(document.createTextNode(a.name));
        b.addEventListener('click', () => { if (!busy) openAgent(a); });
        mineList.appendChild(b);
      });
    };
    const drawHist = () => {
      const runs = (agent && agent.runs) || [];
      hist.hidden = !runs.length; histList.textContent = '';
      runs.forEach((r) => {
        const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button';
        const t = document.createElement('span'); t.textContent = r.task.length > 80 ? r.task.slice(0, 80) + '…' : r.task;
        const m = document.createElement('small'); m.textContent = new Date(r.at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
        b.append(t, m); b.addEventListener('click', () => { output.textContent = r.out; put('runmeta', `${r.label || `Claude · ${D.tiers[r.tier] || ''}`} · ${(r.ms / 1000).toFixed(1)} s · ${m.textContent}`); });
        li.appendChild(b); histList.appendChild(li);
      });
    };
    const openAgent = (a) => {
      agent = a; fill(a); root.classList.remove('editing'); root.classList.add('live');
      lock(true); nav.hidden = true; panes.forEach((p) => { p.hidden = true; }); $('.lx-tabs', root).hidden = true; $('.lx-tpl', root).hidden = true;
      con.hidden = false; status('Live'); put('conname', a.name); put('contier', brain(a.tier, D.tiers).toUpperCase());
      const last = (a.runs || [])[0];
      output.textContent = last ? last.out : 'Ready. Give it a task below.';
      put('runmeta', last ? `Last run ${new Date(last.at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}` : '');
      drawHist(); drawMine(); render(); pubState();
    };
    // publishing to the network (window.SL.net comes from net.js)
    const pub = $('[data-pub]', con), pubB = $('[data-publish]', pub), unpubB = $('[data-unpublish]', pub), pubForm = $('[data-pub-handle]', pub), pubErr = $('[data-pub-err]', pub);
    const pubSay = (m) => { pubErr.textContent = m || ''; pubErr.hidden = !m; };
    const pubDraw = () => {
      put('pubstate', pubAs ? `Published as @${pubAs}` : 'Not published');
      pubB.firstChild.textContent = pubAs ? 'Update on the network ' : 'Publish to the network ';
      unpubB.hidden = !pubAs;
    };
    const pubState = async () => {
      pubAs = null; pubSay(''); pubForm.hidden = true; pubDraw();
      pub.hidden = !runtime && !window.SLNET; // publishing needs the shared network
      const net = window.SL.net; if (!net || !agent) return;
      const id = agent.id;
      try { const h = await net.state(id); if (agent && agent.id === id) { pubAs = h; pubDraw(); } } catch (e) { /* not readable here */ }
    };
    const doPublish = async (handle) => {
      const net = window.SL.net; if (!agent) return;
      if (!net) { pubSay(NEEDS_CLAUDE); return; }
      if (!runtime && window.SLNET && !(await uid())) {
        // sign in first; the page reloads and publishes this agent (resume below)
        pubSay('Sign in with your wallet to publish. Your agent is saved in this browser and is published right after.');
        if (agent._where !== 'account') await save(agent).catch(() => {});
        window.SLNET.signIn({ kind: 'publish', id: agent.id });
        return;
      }
      pubSay(''); pubB.disabled = true;
      try { pubAs = await net.publish(agent, handle); pubForm.hidden = true; pubDraw(); toast(`Published as @${pubAs}. Others can run it now.`); }
      catch (e) { if (e && e.needHandle) { pubForm.hidden = false; $('input', pubForm).focus(); } else pubSay(net.pubErr(e)); }
      finally { pubB.disabled = false; }
    };
    pubB.addEventListener('click', () => doPublish());
    pubForm.addEventListener('submit', (e) => { e.preventDefault(); if (!pubForm.checkValidity()) { pubForm.reportValidity(); return; } doPublish($('input', pubForm).value.trim()); });
    unpubB.addEventListener('click', async () => {
      const net = window.SL.net; if (!net || !agent) return;
      unpubB.disabled = true;
      try { await net.unpublish(agent.id); pubAs = null; pubDraw(); toast('Unpublished'); } catch (e) { pubSay(net.pubErr(e)); } finally { unpubB.disabled = false; }
    });
    const toDraft = (keep) => {
      if (busy) return;
      root.classList.remove('live'); con.hidden = true; nav.hidden = false; lock(false);
      $('.lx-tabs', root).hidden = false; $('.lx-tpl', root).hidden = false; status(keep ? 'Editing' : 'Draft');
      if (!keep) { agent = null; root.classList.remove('editing'); apply('scout'); } else root.classList.add('editing');
      show(0); render(); drawMine();
    };

    const prompt = (a, task) => {
      const style = { brief: 'a short brief in plain prose', bullets: 'clear bullet points', table: 'a compact plain-text table where it helps, otherwise short paragraphs', email: 'a ready-to-send message' }[a.style];
      return `You are "${a.name}", an AI agent someone set up on the Sporelink website.\nYour job: ${a.job}\n\nWrite ${style}, in a ${D.tones[a.tone].toLowerCase()} tone, about ${WORDS[a.length]} words. Use plain text: no Markdown headings.${a.unsure ? ' When you are not sure of something, say so plainly instead of guessing.' : ''} You cannot browse the web or use tools; work from your own knowledge and say when something may be out of date. Today is ${today()}. Reply in the language the task is written in.\n\nTask:\n${task}`;
    };
    const run = async (task) => {
      task = (task || '').trim();
      if (!agent || busy) return;
      if (!task) { toast('Give it a task first'); askTa.focus(); return; }
      if (usedToday(agent) >= agent.limit) { output.textContent = `Daily limit reached: ${agent.limit} run${agent.limit === 1 ? '' : 's'} today. It resets at midnight UTC, or edit the agent to raise the limit.`; return; }
      const sample = await use('sample');
      if (!sample) {
        if (viaOR()) { output.textContent = 'Connect OpenRouter to run agents on this website. Free models cost nothing; Claude uses your OpenRouter credit.'; window.SLAI.open(); }
        else output.textContent = NEEDS_CLAUDE.replace('This works', 'Running agents works');
        return;
      }
      busy = true; status('Working'); runB.disabled = true; stopB.hidden = false; output.textContent = '…'; put('runmeta', `Working on: ${task.length > 90 ? task.slice(0, 90) + '…' : task}`);
      ctrl = new AbortController(); const t0 = performance.now();
      try {
        const r = await sample(prompt(agent, task), { onText: ({ text }) => { output.textContent = text; }, signal: ctrl.signal, cache: false, modelTier: agent.tier });
        const ms = Math.round(performance.now() - t0);
        output.textContent = r.text + (r.truncated ? '\n\n[The answer was cut short.]' : '');
        const d = today();
        agent.used = (agent.day === d ? agent.used || 0 : 0) + 1; agent.day = d; agent.updated = Date.now();
        agent.runs = [{ at: Date.now(), task: task.slice(0, 1000), out: r.text.slice(0, 6000), ms, tier: agent.tier, ...(r.label ? { label: r.label } : {}) }, ...(agent.runs || [])].slice(0, 8);
        put('runmeta', `${r.label || `Claude · ${D.tiers[agent.tier]}`} · ${(ms / 1000).toFixed(1)} s · run ${agent.used} of ${agent.limit} today`);
        try { await save(agent); } catch (e) { toast('The run worked, but it could not be saved'); }
        drawHist(); render();
      } catch (e) {
        output.textContent = (e && e.text ? e.text + '\n\n' : '') + errText(e);
      } finally { busy = false; status('Live'); runB.disabled = false; stopB.hidden = true; }
    };

    // events
    document.addEventListener('sl-ai', () => { render(); if (agent && root.classList.contains('live')) put('contier', brain(agent.tier, D.tiers).toUpperCase()); });
    tabs.forEach((b) => b.addEventListener('click', () => toStep(+b.dataset.step)));
    next.addEventListener('click', () => toStep(step + 1));
    prev.addEventListener('click', () => show(step - 1));
    $$('.lx-tpl [data-tpl]', root).forEach((b) => b.addEventListener('click', () => { if (!root.classList.contains('live')) apply(b.dataset.tpl); }));
    root.addEventListener('input', (e) => { if (!con.contains(e.target)) { err(''); render(); } });
    root.addEventListener('change', (e) => { if (!con.contains(e.target)) render(); });
    f('name').addEventListener('blur', () => { const v = slug(f('name').value); if (v) f('name').value = v; render(); });
    $$('[data-use-tpl]').forEach((b) => b.addEventListener('click', () => {
      if (busy) return;
      if (root.classList.contains('live')) toDraft(false);
      apply(b.dataset.useTpl); show(0);
      $('#launcher').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }));
    go.addEventListener('click', async () => {
      for (let j = 0; j < panes.length - 1; j++) { const m = check(j); if (m) { show(j); err(m); return; } }
      const s = read();
      const task = f('task').value.trim();
      const editing = root.classList.contains('editing') && agent;
      const a = editing ? { ...agent, ...s, updated: Date.now() } : { ...s, id: rid(), created: Date.now(), updated: Date.now(), day: today(), used: 0, runs: [] };
      go.disabled = true; err('');
      try { await save(a); } catch (e) { err('Could not save the agent here. Open the page on claude.ai while signed in.'); go.disabled = false; return; }
      go.disabled = false;
      agents[a.id] = a; root.classList.remove('editing');
      const wasPub = editing && pubAs;
      openAgent(a);
      if (wasPub && window.SL.net) window.SL.net.publish(a).then((h) => { pubAs = h; pubDraw(); toast('Published copy updated'); }).catch(() => {});
      toast(a._where === 'account' ? 'Agent saved to your account' : 'Agent saved in this browser');
      con.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      if (task && !editing) run(task);
    });
    ask.addEventListener('submit', (e) => { e.preventDefault(); if (busy) return; const t = askTa.value; run(t); askTa.value = ''; });
    askTa.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ask.requestSubmit(); } });
    stopB.addEventListener('click', () => { if (ctrl) ctrl.abort(); });
    $('[data-edit]', con).addEventListener('click', () => toDraft(true));
    $('[data-again]', con).addEventListener('click', () => toDraft(false));
    $('[data-del]', con).addEventListener('click', async () => {
      if (!agent || busy) return;
      const b = $('[data-del]', con);
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Click again to delete for good'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Delete this agent'; }, 4000); return; }
      delete b.dataset.sure; b.textContent = 'Delete this agent';
      try { if (pubAs && window.SL.net) await window.SL.net.unpublish(agent.id).catch(() => {}); await remove(agent); delete agents[agent.id]; toast('Agent deleted'); toDraft(false); } catch (e) { toast('Could not delete it. Please try again.'); }
    });

    apply('scout'); show(0); render();
    loadAll().then(() => {
      // back from a wallet sign-in started by Publish: open that agent and publish it
      const r = !runtime && window.SLNET && window.SLNET.resume('publish');
      const a = r && agents[r.id];
      if (!a) return;
      openAgent(a);
      $('#launcher').scrollIntoView({ block: 'start' });
      (a._where === 'account' ? Promise.resolve() : save(a)).catch(() => {}).then(() => doPublish());
    });
  });
})();
