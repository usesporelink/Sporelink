// The Sporelink network on usesporelink.com: a Supabase database with live updates and presence,
// and sign-in with a wallet (Sign-In with Ethereum, checked by Supabase). Bundled by build.mjs into
// dist/assets/js/net/sb.js and loaded by static/js/sbnet.js only on usesporelink.com.
//
// The rest of the site sees the same small document API it uses inside Claude:
//   db.doc(path).get() / .set(data) / .delete() / .onSnapshot(cb)
//   db.collection(path).get() / .onSnapshot(cb)
// Documents live in one table, public.docs (see supabase/schema.sql), whose row level security
// lets anyone read the network and lets each signed-in wallet write only its own documents.
// Only Supabase's database and realtime clients are bundled; sign-in is the few requests below,
// which keeps this file small enough to load on every page (for the online count).
import { PostgrestClient } from '@supabase/postgrest-js';
import { RealtimeClient } from '@supabase/realtime-js';
import { getAddress, recoverMessageAddress } from 'viem';
import { createSiweMessage, generateSiweNonce } from 'viem/siwe';

const PUBLIC = ['creators', 'runs', 'groves'];
const colOf = (path) => path.replace(/\/[^/]+$/, '');
const idOf = (path) => path.slice(path.lastIndexOf('/') + 1);
const snapOf = (path, data) => ({ id: idOf(path), exists: data !== undefined, data: () => data });

// Database errors, in words a person can act on.
const fail = (error) => {
  const code = String((error && error.code) || '');
  const text = String((error && error.message) || '');
  let message = 'Could not save. Please try again.';
  if (code === '23505') message = /grove/i.test(text) ? 'A Grove with that name exists. Join it, or pick another name.' : 'That handle is taken. Pick another handle.';
  else if (code === '42501' || /row-level security|permission denied/i.test(text)) message = readSession() ? 'Only the account that owns this can change it.' : 'Sign in with your wallet first.';
  else if (code === 'P0001') message = text;
  else if (code === '23514') message = 'That is too long to save.';
  else if (/jwt|token/i.test(text) || code === 'PGRST301' || code === 'PGRST303') message = 'Your sign-in has expired. Sign in with your wallet again.';
  else if (/fetch|network|load failed/i.test(text)) message = 'The network could not be reached. Check your connection and try again.';
  return Object.assign(new Error(message), { user: true, code: code || 'network' });
};

const SKEY = 'sl-net-auth';
const now = () => Math.floor(Date.now() / 1000);
const readSession = () => { try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); return s && s.access_token && s.refresh_token && s.user ? s : null; } catch (e) { return null; } };
const writeSession = (s) => { try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) { /* private mode: this tab only */ } };
// one tab at a time refreshes the session; the others then read what it stored
const locked = (fn) => (navigator.locks && navigator.locks.request ? navigator.locks.request('sl-net-auth', fn) : fn());

export function start({ url, key, chainId }) {
  // ---------- the session: Supabase auth over plain requests ----------
  let session = readSession();
  const subs = new Set();
  const emit = (ev) => subs.forEach((f) => { try { f(ev, session ? { uid: session.user.id, address: addressOf(session.user) } : null); } catch (e) { /* listener */ } });
  const authReq = async (pathAndQuery, body, token) => {
    const r = await fetch(`${url}/auth/v1/${pathAndQuery}`, {
      method: 'POST',
      headers: { apikey: key, 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body || {}),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.msg || j.message || j.error_description || `HTTP ${r.status}`), { status: r.status, code: j.error_code || j.code || '' });
    return j;
  };
  const keep = (j) => ({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || now() + (j.expires_in || 3600), user: j.user });
  const refresh = () => locked(async () => {
    const stored = readSession();
    if (stored && stored.access_token !== (session && session.access_token)) { session = stored; if (session.expires_at - now() > 60) return session; }
    if (!session) return null;
    try {
      session = keep(await authReq('token?grant_type=refresh_token', { refresh_token: session.refresh_token }));
      writeSession(session);
    } catch (e) {
      if (e.status >= 400 && e.status < 500) { session = null; writeSession(null); emit('SIGNED_OUT'); }
      throw e;
    }
    return session;
  });
  let refreshing = null;
  const token = async () => {
    if (!session) session = readSession();
    if (!session) return null;
    if (session.expires_at - now() > 60) return session.access_token;
    refreshing = refreshing || refresh().finally(() => { refreshing = null; });
    try { const s = await refreshing; return s ? s.access_token : null; } catch (e) { return session ? session.access_token : null; }
  };
  // another tab signed in or out
  addEventListener('storage', (e) => {
    if (e.key !== SKEY) return;
    const was = session && session.user.id;
    session = readSession();
    if ((session && session.user.id) !== was) emit(session ? 'SIGNED_IN' : 'SIGNED_OUT');
  });

  const authedFetch = async (input, init = {}) => {
    const t = await token();
    const headers = new Headers(init.headers || {});
    if (t) headers.set('authorization', `Bearer ${t}`); else headers.delete('authorization');
    return fetch(input, { ...init, headers });
  };
  const rest = new PostgrestClient(`${url}/rest/v1`, { headers: { apikey: key }, fetch: authedFetch });
  const realtime = new RealtimeClient(`${url.replace(/^http/, 'ws')}/realtime/v1`, { params: { apikey: key }, accessToken: token });
  const sb = { from: (t) => rest.from(t), channel: (n, o) => realtime.channel(n, o) };

  // ---------- documents ----------
  const fetchCol = async (col) => {
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('docs').select('path,data').eq('col', col).order('path').range(from, from + 999);
      if (error) throw fail(error);
      rows.push(...data);
      if (data.length < 1000) return rows;
    }
  };
  const getDoc = async (path) => {
    const { data, error } = await sb.from('docs').select('data').eq('path', path).maybeSingle();
    if (error) throw fail(error);
    return data ? data.data : undefined;
  };

  // live collections and documents: one realtime channel for the table, a full read on (re)connect
  const cols = new Map(); // col -> { rows: Map(path -> data), subs: Set, loaded }
  const docs = new Map(); // path -> { data, subs: Set }
  const emitCol = (col) => {
    const w = cols.get(col); if (!w || !w.loaded) return;
    const list = [...w.rows].map(([p, d]) => snapOf(p, d));
    w.subs.forEach(({ cb }) => { try { cb({ docs: list, size: list.length, empty: !list.length }); } catch (e) { console.warn('[sporelink net]', e); } });
  };
  const emitDoc = (path) => {
    const w = docs.get(path); if (!w) return;
    w.subs.forEach(({ cb }) => { try { cb(snapOf(path, w.data)); } catch (e) { console.warn('[sporelink net]', e); } });
  };
  const refreshCol = (col) => fetchCol(col).then((rows) => {
    const w = cols.get(col); if (!w) return;
    w.rows = new Map(rows.map((r) => [r.path, r.data])); w.loaded = true; emitCol(col);
  }, (e) => { const w = cols.get(col); if (w) w.subs.forEach(({ err }) => err && err(e)); });
  const refreshDoc = (path) => getDoc(path).then((d) => { const w = docs.get(path); if (w) { w.data = d; emitDoc(path); } }, () => {});
  const refreshAll = () => { cols.forEach((_, c) => refreshCol(c)); docs.forEach((_, p) => refreshDoc(p)); };

  let chan = null, poll = 0, live = false;
  const startPolling = () => { if (!poll) poll = setInterval(() => { if (!document.hidden) refreshAll(); }, 30000); };
  const listen = () => {
    if (chan) return;
    chan = sb.channel('docs-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, (p) => {
        const row = p.new && p.new.path ? p.new : null;
        const path = row ? row.path : p.old && p.old.path;
        if (!path) return;
        const col = colOf(path), w = cols.get(col);
        if (w && w.loaded) { if (p.eventType === 'DELETE') w.rows.delete(path); else w.rows.set(path, row.data); emitCol(col); }
        const d = docs.get(path);
        if (d) { d.data = p.eventType === 'DELETE' ? undefined : row.data; emitDoc(path); }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') { live = true; if (poll) { clearInterval(poll); poll = 0; } refreshAll(); }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') { live = false; startPolling(); }
      });
    setTimeout(() => { if (!live) startPolling(); }, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !live) refreshAll(); });
  };
  const watchCol = (col, cb, err) => {
    let w = cols.get(col);
    const sub = { cb, err };
    if (!w) { w = { rows: new Map(), subs: new Set(), loaded: false }; cols.set(col, w); w.subs.add(sub); refreshCol(col); }
    else { w.subs.add(sub); if (w.loaded) emitCol(col); }
    listen();
    return () => w.subs.delete(sub);
  };
  const watchDoc = (path, cb, err) => {
    let w = docs.get(path);
    const sub = { cb, err };
    if (!w) { w = { data: undefined, subs: new Set() }; docs.set(path, w); }
    w.subs.add(sub);
    refreshDoc(path);
    listen();
    return () => w.subs.delete(sub);
  };
  // after a write, show it at once (live updates follow, for everyone else)
  const local = (path, data) => {
    const w = cols.get(colOf(path));
    if (w && w.loaded) { if (data === undefined) w.rows.delete(path); else w.rows.set(path, data); emitCol(colOf(path)); }
    const d = docs.get(path); if (d) { d.data = data; emitDoc(path); }
  };

  const db = {
    doc: (path) => ({
      id: idOf(path),
      get: async () => snapOf(path, await getDoc(path)),
      set: async (data) => {
        const value = JSON.parse(JSON.stringify(data));
        const { error } = await sb.from('docs').upsert({ path, data: value }, { onConflict: 'path' });
        if (error) throw fail(error);
        local(path, value);
      },
      delete: async () => {
        const { error } = await sb.from('docs').delete().eq('path', path);
        if (error) throw fail(error);
        local(path, undefined);
      },
      // for owner tools: change or remove a document that must exist, and say so when the rules refused
      updateExisting: async (data) => {
        const value = JSON.parse(JSON.stringify(data));
        const { data: rows, error } = await sb.from('docs').update({ data: value }).eq('path', path).select('path');
        if (error) throw fail(error);
        if (!rows || !rows.length) throw fail({ code: '42501' });
        local(path, value);
      },
      deleteExisting: async () => {
        const { data: rows, error } = await sb.from('docs').delete().eq('path', path).select('path');
        if (error) throw fail(error);
        if (!rows || !rows.length) throw fail({ code: '42501' });
        local(path, undefined);
      },
      onSnapshot: (cb, err) => watchDoc(path, cb, err),
    }),
    collection: (col) => ({
      get: async () => { const rows = await fetchCol(col); const list = rows.map((r) => snapOf(r.path, r.data)); return { docs: list, size: list.length, empty: !list.length }; },
      onSnapshot: (cb, err) => watchCol(col, cb, err),
    }),
    isPublic: (col) => PUBLIC.includes(col),
  };

  // ---------- sign-in with a wallet ----------
  const addressOf = (user) => {
    const m = (user && user.user_metadata) || {};
    const c = m.custom_claims || {};
    const ids = (user && user.identities) || [];
    const fromId = ids.map((i) => (i.identity_data && (i.identity_data.address || (i.identity_data.custom_claims || {}).address)) || '').find(Boolean);
    const sub = String(m.sub || ids.map((i) => i.id).find((x) => /0x[0-9a-f]{40}/i.test(x || '')) || '');
    const a = c.address || m.address || m.wallet_address || fromId || (sub.match(/0x[0-9a-fA-F]{40}/) || [])[0] || '';
    return /^0x[0-9a-fA-F]{40}$/.test(a) ? a : null;
  };
  const auth = {
    async current() {
      if (!session) session = readSession();
      if (!session) return null;
      if (session.expires_at - now() <= 60) await token();
      return session ? { uid: session.user.id, address: addressOf(session.user) } : null;
    },
    peek: () => { const s = session || readSession(); return s ? { uid: s.user.id, address: addressOf(s.user) } : null; },
    message(address) {
      return createSiweMessage({
        address: getAddress(address), chainId, domain: location.host, uri: `${location.origin}/`, version: '1',
        nonce: generateSiweNonce(), issuedAt: new Date(),
        statement: 'Sign in to the Sporelink network. This is a free message: it sends no transaction and costs nothing.',
      });
    },
    async signIn(message, signature) {
      let j;
      try { j = await authReq('token?grant_type=web3', { chain: 'ethereum', message, signature }); }
      catch (error) {
        const t = `${error.code} ${error.message}`;
        const msg = /disabled/i.test(t) ? 'Wallet sign-in is switched off for the network right now. Please try again later.'
          : /rate|too.many|429/i.test(t) || error.status === 429 ? 'Too many sign-ins from this connection. Wait a few minutes, then try again.'
          : /uri|domain|redirect/i.test(t) ? 'This address is not allowed to sign in to the network.'
          : /fetch|network|load failed/i.test(t) ? 'The network could not be reached. Check your connection and try again.'
          : 'The network did not accept the signature. Please try again.';
        throw Object.assign(new Error(msg), { user: true, code: error.code || 'auth' });
      }
      session = keep(j); writeSession(session);
      realtime.setAuth().catch(() => {});
      emit('SIGNED_IN');
      return { uid: session.user.id, address: addressOf(session.user) };
    },
    async signOut() {
      const t = session && session.access_token;
      session = null; writeSession(null);
      if (t) authReq('logout?scope=local', {}, t).catch(() => {});
      realtime.setAuth().catch(() => {});
      emit('SIGNED_OUT');
    },
    onChange(fn) { subs.add(fn); return () => subs.delete(fn); },
  };

  // ---------- who is online: realtime presence, nothing stored ----------
  const room = () => {
    const rid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`);
    let browser = null;
    try { browser = localStorage.getItem('sl-browser') || rid(); localStorage.setItem('sl-browser', browser); } catch (e) { browser = rid(); }
    const tab = rid();
    const ch = sb.channel('online', { config: { presence: { key: tab } } });
    let state = {}, joined = false, onPeers = null, onErr = null;
    const track = () => (joined ? ch.track({ b: browser, s: state, at: Date.now() }) : Promise.resolve());
    const peers = () => Object.entries(ch.presenceState()).map(([k, metas]) => {
      const m = metas[metas.length - 1] || {};
      return { kind: 'viewer', isMe: m.b === browser, sameTab: k === tab, presence: m.s || {}, updatedAt: m.at || 0 };
    });
    ch.on('presence', { event: 'sync' }, () => { if (onPeers) onPeers({ peers: peers() }); });
    ch.subscribe((status) => {
      if (status === 'SUBSCRIBED') { joined = true; track(); }
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') { joined = false; if (onErr) onErr(new Error(status)); }
    });
    return {
      presence(p) {
        state = { ...state, ...p };
        Object.keys(state).forEach((k) => { if (state[k] == null) delete state[k]; });
        return track();
      },
      onPeers(cb, err) { onPeers = cb; onErr = err; if (joined) cb({ peers: peers() }); },
    };
  };

  // Owners may remove network records that break the rules (supabase/owners.sql). The database decides.
  const isOwner = async () => {
    if (!(await auth.current())) return false;
    const { data, error } = await rest.rpc('sl_is_owner');
    return !error && data === true;
  };

  // SPORE tips and the holder badge: a creator shows a wallet on their profile by signing this
  // message with it. Every visitor checks the signature, so a profile can only show a wallet its
  // owner controls, and a signature copied onto another profile does not match that profile's id.
  const walletText = (uid, address) => `Sporelink creator wallet\n\nI use this wallet for SPORE tips and the SPORE holder badge on my Sporelink profile. This is a free message: it sends no transaction and costs nothing.\n\nProfile: ${uid}\nWallet: ${getAddress(address)}\nNetwork: Base (chain ID ${chainId})`;
  const verifyWallet = async (uid, address, signature) => {
    try {
      const a = await recoverMessageAddress({ message: walletText(uid, address), signature });
      return a.toLowerCase() === String(address).toLowerCase();
    } catch (e) { return false; }
  };

  return { db, auth, room, isOwner, walletText, verifyWallet };
}
