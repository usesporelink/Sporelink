// The Sporelink network on usesporelink.com: published agents, runs, Spore Points, Groves, agents
// saved to your account and who is online, in Supabase (see supabase/schema.sql and src/net/sb.mjs).
// Inside Claude the page uses Claude's own database instead, and this file does nothing.
// You read the network without signing in; to write you sign in with your wallet: Privy connects
// it (wallet.js), the wallet signs a free Sign-In with Ethereum message, and Supabase checks it.
// The key below is Supabase's publishable key: it is meant to be public, and the database's row
// level security decides what it may do.
(() => {
  const HOSTS = ['usesporelink.com', 'www.usesporelink.com', 'localhost', '127.0.0.1'];
  if (!HOSTS.includes(location.hostname)) return;
  if (typeof window.claude === 'object' && window.claude && typeof window.claude.use === 'function') return;

  const CFG = {
    url: 'https://bgykajvcedhfsdhophbe.supabase.co',
    key: 'sb_publishable_OVXpgY1EbktyoU5fuTnxqQ_m3KkfTOM',
    chainId: 8453, // Base, named in the sign-in message
  };
  const JS = new URL('.', document.currentScript.src);
  const toast = (m) => (window.slToast ? window.slToast(m) : null);
  const uerr = (m, extra) => Object.assign(new Error(m), { user: true }, extra || {});

  let netP = null;
  const load = () => netP || (netP = import(new URL('net/sb.js', JS).href).then((m) => m.start(CFG)).catch((e) => { netP = null; throw e; }));
  let roomP = null;

  // A quick look at the stored sign-in, without loading anything (for labels and buttons).
  const peek = () => {
    try {
      const s = JSON.parse(localStorage.getItem('sl-net-auth') || 'null');
      return s && s.user && s.user.id ? { uid: s.user.id } : null;
    } catch (e) { return null; }
  };

  let busy = false;
  const api = {
    load,
    peek,
    db: () => load().then((n) => n.db).catch(() => null),
    user: () => load().then(async (n) => {
      const s = await n.auth.current();
      return s ? { id: async () => s.uid, can: async () => true, address: s.address, isOwner: () => n.isOwner() } : null;
    }).catch(() => null),
    room: () => roomP || (roomP = load().then((n) => n.room()).catch(() => { roomP = null; return null; })),
    // SPORE tips: the message a creator's wallet signs to show it on their profile, and the check
    walletText: (uid, address) => load().then((n) => n.walletText(uid, address)),
    verifyWallet: (uid, address, sig) => load().then((n) => n.verifyWallet(uid, address, sig)).catch(() => false),
    // Sign in with the connected wallet (connecting it first if needed), then reload the page so
    // every part of it shows your own data. `after` is kept for the reloaded page (see resume()).
    async signIn(after) {
      if (busy) return false;
      busy = true;
      try {
        const W = window.SLW;
        if (!W) throw uerr('Wallet sign-in is not available on this page.');
        let address = W.address();
        if (!address) { toast('Connect your wallet first'); address = await W.connect(); }
        const n = await load();
        const message = n.auth.message(address);
        toast('Sign the message in your wallet. It is free and sends nothing.');
        const signature = await W.sign(message);
        await n.auth.signIn(message, signature);
        try {
          sessionStorage.setItem('sl-flash', 'Signed in to the Sporelink network');
          if (after) sessionStorage.setItem('sl-resume', JSON.stringify(after));
        } catch (e) { /* no session storage: the page still reloads signed in */ }
        location.reload();
        return true;
      } catch (e) {
        if (!(e && e.cancel)) toast(e && e.user ? e.message : 'Sign-in did not finish. Please try again.');
        return false;
      } finally { busy = false; }
    },
    async signOut(reload) {
      const had = !!peek();
      try { const n = await load(); await n.auth.signOut(); } catch (e) { try { localStorage.removeItem('sl-net-auth'); } catch (e2) { /* nothing stored */ } }
      if (had && reload) { try { sessionStorage.setItem('sl-flash', 'Signed out of the Sporelink network'); } catch (e) { /* fine */ } location.reload(); }
    },
    // What the page asked for before a sign-in reload, read once.
    resume(kind) {
      try {
        const r = JSON.parse(sessionStorage.getItem('sl-resume') || 'null');
        if (!r || r.kind !== kind) return null;
        sessionStorage.removeItem('sl-resume');
        return r;
      } catch (e) { return null; }
    },
  };
  window.SLNET = api;

  // a message carried over a reload
  try {
    const m = sessionStorage.getItem('sl-flash');
    if (m) { sessionStorage.removeItem('sl-flash'); addEventListener('load', () => setTimeout(() => toast(m), 300)); }
  } catch (e) { /* none */ }

  // any "Sign in with your wallet" button on the page
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-net-signin]');
    if (!b) return;
    e.preventDefault();
    api.signIn(b.dataset.netSignin ? { kind: b.dataset.netSignin } : null);
  });

  // Disconnecting the wallet, or switching to another one, signs you out of the network too.
  document.addEventListener('sl-wallet', (e) => {
    const s = peek(); if (!s) return;
    const to = e.detail && e.detail.address;
    if (!to) { api.signOut(true); return; }
    load().then(async (n) => {
      const cur = await n.auth.current();
      if (cur && cur.address && cur.address.toLowerCase() !== to.toLowerCase()) api.signOut(true);
    }).catch(() => {});
  });
})();
