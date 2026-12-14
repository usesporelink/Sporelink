// AI on usesporelink.com: the chat and the agent launcher, run through the visitor's own OpenRouter account.
// Inside Claude, Sporelink runs on the visitor's own Claude (live.js uses window.claude). On the public
// website there is no Claude runtime, so visitors connect OpenRouter instead: they sign in at
// openrouter.ai and approve a key for this site (OAuth with PKCE, no secret involved). The key stays in
// this tab's sessionStorage, expires after a day and is capped at $5 unless they change that.
// Sporelink has no server: messages go from the browser to OpenRouter and nowhere else.
(() => {
  const HOSTS = ['usesporelink.com', 'www.usesporelink.com', 'localhost', '127.0.0.1'];
  if (!HOSTS.includes(location.hostname) || (typeof window.claude === 'object' && window.claude)) return;
  if (!window.crypto || !crypto.subtle) return;

  const OR = 'https://openrouter.ai';
  const K_KEY = 'sl-or-key', K_PKCE = 'sl-or-pkce', K_MODEL = 'sl-ai-model', K_FREE = 'sl-or-free';
  const CLAUDE = {
    quick: ['anthropic/claude-haiku-5.5', 'Claude Haiku 5.5'],
    default: ['anthropic/claude-sonnet-5.5', 'Claude Sonnet 5.5'],
    complex: ['anthropic/claude-opus-5.5', 'Claude Opus 5.5'],
  };
  const FREE_PREF = ['z-ai/glm-5.3:free', 'google/gemma-4-31b-it:free', 'nvidia/nemotron-3.5-super-vl:free', 'meta/muse-ember-1.1:free'];
  const ss = {
    get: (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } },
  };
  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } },
  };
  const toast = (m) => (window.slToast ? window.slToast(m) : null);
  const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
  const emit = () => document.dispatchEvent(new CustomEvent('sl-ai'));

  let key = ss.get(K_KEY);
  let free = ss.get(K_FREE); // { id, name } of the free model in use
  const model = () => ls.get(K_MODEL) || 'claude';

  // ---------- connect: OAuth with PKCE ----------
  const connect = async () => {
    const verifier = rand(32), state = rand(16);
    const challenge = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    ss.set(K_PKCE, { verifier, state, hash: location.hash });
    const q = new URLSearchParams({
      callback_url: location.origin + location.pathname, code_challenge: challenge, code_challenge_method: 'S256',
      state, key_label: 'Sporelink website', limit: '5', expiration: '1-day',
    });
    location.assign(`${OR}/auth?${q}`);
  };
  const finish = async () => {
    const q = new URLSearchParams(location.search);
    const code = q.get('code'), st = q.get('state');
    if (!code) return;
    const pk = ss.get(K_PKCE);
    ss.set(K_PKCE, null);
    ['code', 'state'].forEach((p) => q.delete(p));
    history.replaceState(null, '', location.pathname + (q.toString() ? `?${q}` : '') + ((pk && pk.hash) || location.hash));
    if (!pk || pk.state !== st) { toast('That OpenRouter sign-in did not start here. Please connect again.'); return; }
    try {
      const r = await fetch(`${OR}/api/v1/auth/keys`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, code_verifier: pk.verifier, code_challenge_method: 'S256' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.key) throw new Error((j.error && j.error.message) || `HTTP ${r.status}`);
      key = j.key; ss.set(K_KEY, key);
      // a brand-new account with no credit starts on the free model
      try {
        const k = await (await fetch(`${OR}/api/v1/key`, { headers: { Authorization: `Bearer ${key}` } })).json();
        if (k && k.data && k.data.is_free_tier && !ls.get(K_MODEL)) ls.set(K_MODEL, 'free');
      } catch (e) { /* keep the current choice */ }
      toast('OpenRouter connected. Chat and agents work on this page now.');
      emit();
    } catch (e) {
      toast('OpenRouter did not connect. Please try again.');
    }
  };
  const disconnect = () => { key = null; ss.set(K_KEY, null); emit(); toast('OpenRouter disconnected from this tab'); };

  // ---------- the free model: picked from OpenRouter's live list ----------
  let freeP = null;
  const pickFree = () => freeP || (freeP = (free ? Promise.resolve(free) : fetch(`${OR}/api/v1/models`).then((r) => r.json()).then((j) => {
    const all = (j.data || []).filter((m) => /:free$/.test(m.id) && !m.id.startsWith('~'));
    const m = FREE_PREF.map((id) => all.find((x) => x.id === id)).find(Boolean) || all.sort((a, b) => (b.created || 0) - (a.created || 0))[0];
    if (!m) throw new Error('none');
    free = { id: m.id, name: m.name.replace(/\s*\(free\)\s*$/i, '').replace(/^[^:]{1,40}:\s*/, '') };
    ss.set(K_FREE, free); return free;
  })).catch((e) => { freeP = null; throw e; }));

  const pick = async (tier) => {
    if (model() === 'free') { const f = await pickFree(); return { id: f.id, label: `${f.name} (free)` }; }
    const [id, label] = CLAUDE[tier] || CLAUDE.default;
    return { id, label };
  };
  const label = (tier) => (model() === 'free' ? `${free ? free.name : 'Free model'} (free) · OpenRouter` : `${(CLAUDE[tier] || CLAUDE.default)[1]} · OpenRouter`);

  // ---------- sample(): the same shape live.js uses with Claude ----------
  const fail = (code, message) => Object.assign(new Error(message), { code, text: '' });
  const sample = async (input, opts = {}) => {
    if (!key) throw fail('or_auth', 'Connect OpenRouter to get answers on this website.');
    const m = await pick(opts.modelTier).catch(() => { throw fail('or_model', 'No free model is available on OpenRouter right now. Choose Claude, or try again later.'); });
    const messages = typeof input === 'string' ? [{ role: 'user', content: input }] : input.map((x) => ({ role: x.role, content: String(x.content) }));
    let r;
    try {
      r = await fetch(`${OR}/api/v1/chat/completions`, {
        method: 'POST', signal: opts.signal,
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'HTTP-Referer': 'https://usesporelink.com/', 'X-OpenRouter-Title': 'Sporelink' },
        body: JSON.stringify({ model: m.id, messages, stream: true, max_tokens: 1600 }),
      });
    } catch (e) {
      if (e && e.name === 'AbortError') throw e;
      throw fail('or_net', 'Could not reach OpenRouter. Check your connection and try again.');
    }
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const msg = (j.error && j.error.message) || '';
      if (r.status === 401) { key = null; ss.set(K_KEY, null); emit(); throw fail('or_auth', 'Your OpenRouter key has expired or was revoked. Connect OpenRouter again.'); }
      if (r.status === 402) throw fail('or_credit', `Your OpenRouter account has no credit left for ${m.label}. Add credit at openrouter.ai, or switch to the free model in the AI settings.`);
      if (r.status === 429) throw fail('or_rate', `${m.label} is rate-limited right now. Wait a minute, or pick another model in the AI settings.`);
      if (r.status === 404 || r.status === 400) { if (model() === 'free') { free = null; freeP = null; ss.set(K_FREE, null); } throw fail('or_model', `OpenRouter could not use ${m.label}${msg ? `: ${msg}` : ''}. Try again or pick another model.`); }
      throw fail('or_other', `OpenRouter answered with an error${msg ? `: ${msg}` : ` (${r.status})`}. Please try again.`);
    }
    const reader = r.body.getReader(), dec = new TextDecoder();
    let buf = '', text = '', finish = null;
    for (;;) {
      let chunk;
      try { chunk = await reader.read(); } catch (e) {
        // stopped, or the connection dropped mid-answer: keep what already arrived
        if (e && e.name === 'AbortError') { try { e.text = text; } catch (x) { /* read-only */ } throw e; }
        throw Object.assign(fail('or_net', 'The connection to OpenRouter dropped before the answer finished. Please try again.'), { text });
      }
      const { done, value } = chunk;
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue; // comments such as ": OPENROUTER PROCESSING"
        const data = line.slice(5).trim();
        if (data === '[DONE]') continue;
        let c; try { c = JSON.parse(data); } catch (e) { continue; }
        if (c.error) throw Object.assign(fail('or_other', `The model stopped with an error: ${c.error.message || 'unknown'}. Please try again.`), { text });
        const ch = c.choices && c.choices[0];
        if (ch && ch.delta && ch.delta.content) { text += ch.delta.content; if (opts.onText) opts.onText({ text }); }
        if (ch && ch.finish_reason) finish = ch.finish_reason;
      }
    }
    return { text, truncated: finish === 'length', label: m.label };
  };

  // ---------- the settings dialog ----------
  const dlg = document.createElement('dialog');
  dlg.className = 'dlg ai-dlg';
  dlg.setAttribute('aria-labelledby', 'ai-title');
  dlg.innerHTML = `<div class="dlg-in">
    <div class="dlg-h"><h3 id="ai-title">AI on this website</h3><button class="ico" type="button" data-ai-close aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <p class="muted">Inside Claude, ${'Sporelink'} runs on your own Claude. Here on usesporelink.com, the chat and your agents run through your own OpenRouter account. ${'Sporelink'} has no server and never sees your messages or your key.</p>
    <p class="ai-st"><i></i><span data-ai-st></span></p>
    <fieldset class="ai-models"><legend>Model</legend>
      <label><input type="radio" name="ai-model" value="claude"><span><b>Claude</b><small>Haiku 5.5, Sonnet 5.5 or Opus 5.5, by the agent’s thinking power. Paid from your OpenRouter credit.</small></span></label>
      <label><input type="radio" name="ai-model" value="free"><span><b>Free model</b><small><span data-ai-free>A free model on OpenRouter</span>. Costs nothing, within OpenRouter’s free limits.</small></span></label>
    </fieldset>
    <div class="btns"><button class="btn btn-fill" type="button" data-ai-connect>Connect OpenRouter</button><button class="btn btn-ghost" type="button" data-ai-out>Disconnect</button></div>
    <p class="fine">You sign in at openrouter.ai and approve a key for this site. It is kept only in this browser tab, expires after a day and can spend at most $5 unless you change that when you approve it. Free models need an OpenRouter account but no credit.</p>
  </div>`;
  const $ = (s) => dlg.querySelector(s);
  const draw = () => {
    $('[data-ai-st]').textContent = key ? `Connected · key …${key.slice(-4)}` : 'Not connected';
    dlg.classList.toggle('on', !!key);
    $('[data-ai-connect]').hidden = !!key;
    $('[data-ai-out]').hidden = !key;
    dlg.querySelectorAll('[name="ai-model"]').forEach((r) => { r.checked = r.value === model(); });
    if (free) $('[data-ai-free]').textContent = free.name;
  };
  const open = () => {
    if (!dlg.isConnected) document.body.append(dlg);
    draw();
    pickFree().then(draw).catch(() => {});
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  };
  $('[data-ai-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('[data-ai-connect]').addEventListener('click', () => { $('[data-ai-connect]').disabled = true; connect().catch(() => { $('[data-ai-connect]').disabled = false; toast('Could not start the OpenRouter sign-in here.'); }); });
  $('[data-ai-out]').addEventListener('click', () => { disconnect(); draw(); });
  dlg.addEventListener('change', (e) => { if (e.target.name === 'ai-model') { ls.set(K_MODEL, e.target.value); emit(); } });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-ai-open]')) { e.preventDefault(); open(); } });

  // copy written for Claude, swapped for the website's own wording (see alt() in src/ui.mjs)
  document.querySelectorAll('[data-public]').forEach((e) => { e.textContent = e.dataset.public; });
  document.querySelectorAll('.lx-f small [data-public]').forEach((e) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.dataset.aiOpen = ''; b.textContent = 'AI settings'; e.after(' ', b); });
  window.SLAI = { ready: () => !!key, sample, open, label, model };
  finish();
})();
