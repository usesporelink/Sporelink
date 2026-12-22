// Connect wallet: sign in with a wallet through Privy, on usesporelink.com.
// The Privy code (assets/js/wallet/, from src/wallet/app.jsx) loads only when someone presses
// Connect wallet, or when they signed in on an earlier visit. Inside the Claude artifact and on
// other hosts the button stays hidden. Balances are read from the Base public RPC.
// The only transaction the site ever asks for is a SPORE tip, and only after the person presses Send
// tip and approves it in their wallet. window.SLW lets sbnet.js (the network) connect the wallet and
// ask it to sign the free sign-in message, and lets net.js send a tip.
(() => {
  const HOSTS = ['usesporelink.com', 'www.usesporelink.com', 'localhost', '127.0.0.1'];
  if (!HOSTS.includes(location.hostname)) return;
  const btns = [...document.querySelectorAll('[data-wallet]')];
  if (!btns.length) return;

  const APP_ID = 'cmxnfhb5501ez0glhzv2pxc5m';
  const RPC = 'https://mainnet.base.org';
  const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'; // USD Coin on Base
  const SPORE = '0x3e39Be8AAFf44444ED9866e68ae9012cbd4dCCCC'; // the Sporelink token on Base
  const EXPLORER = 'https://basescan.org/address/';
  const KEY = 'sl-wallet';
  const JS = new URL('.', document.currentScript.src);
  const ROOT = new URL(document.body.dataset.root || './', location.href).href;
  const toast = (m) => (window.slToast ? window.slToast(m) : null);
  const isAddr = (a) => typeof a === 'string' && /^0x[0-9a-fA-F]{40}$/.test(a);
  const short = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
  const store = {
    get: () => { try { const a = localStorage.getItem(KEY); return isAddr(a) ? a : null; } catch (e) { return null; } },
    set: (a) => { try { if (a) localStorage.setItem(KEY, a); else localStorage.removeItem(KEY); } catch (e) { /* private mode */ } },
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // state: address is shown at once from the last visit, then confirmed by Privy
  let address = store.get();
  let busy = false;
  let ready = false;
  let api = null;
  let loading = null;
  let wantLogin = false;
  const waiters = [];
  const connWaiters = []; // SLW.connect() promises, settled when the wallet connects or the person gives up
  const settle = (ok, v) => { while (connWaiters.length) { const w = connWaiters.shift(); if (ok) w.res(v); else w.rej(v); } };

  btns.forEach((b) => { b.hidden = false; });
  const draw = () => btns.forEach((b) => {
    const label = b.querySelector('[data-wallet-label]');
    b.dataset.state = busy ? 'busy' : address ? 'on' : 'off';
    if (busy) label.textContent = 'Connecting…';
    else if (address) label.textContent = short(address);
    else label.innerHTML = 'Connect<span class="wl-x"> wallet</span>';
    b.title = address ? `Wallet ${address}` : 'Sign in with your wallet';
  });

  const onChange = (ev) => {
    if (ev.type === 'error') {
      busy = false; wantLogin = false; draw();
      const cancel = /exited|closed|cancel/i.test(ev.code);
      if (!cancel) toast('The wallet did not connect. Please try again.');
      settle(false, Object.assign(new Error('The wallet did not connect.'), { cancel }));
      return;
    }
    const was = address;
    ready = ev.ready;
    if (!ready) return;
    address = ev.authenticated && isAddr(ev.address) ? ev.address : null;
    store.set(address);
    if (address && !was) { busy = false; toast('Wallet connected'); }
    if (!address && was) closeMenu();
    if (address) settle(true, address);
    if (ready && was && address !== was) document.dispatchEvent(new CustomEvent('sl-wallet', { detail: { address } }));
    if (wantLogin && !ev.authenticated) { wantLogin = false; api.login(); }
    else if (ev.authenticated) busy = false;
    draw();
    while (waiters.length) waiters.shift()(api);
  };

  const load = () => loading || (loading = import(new URL('wallet/app.js', JS).href).then((m) => {
    const art = document.querySelector('img[src*="art/m-bandana."]');
    api = m.mount({ appId: APP_ID, logo: art ? art.src : new URL('../art/m-bandana.webp', JS).href, root: ROOT, onChange });
    return api;
  }));
  const whenReady = () => load().then(() => (ready ? api : new Promise((r) => waiters.push(r))));

  const connect = () => {
    busy = true; draw();
    wantLogin = true;
    load().then(() => { if (ready && wantLogin) { wantLogin = false; api.login(); } }).catch(() => {
      busy = false; wantLogin = false; loading = null; draw();
      toast('The wallet sign-in could not load. Check your connection and try again.');
      settle(false, Object.assign(new Error('The wallet sign-in could not load.'), { cancel: true }));
    });
  };

  // ---------- the menu of a connected wallet ----------
  const menu = el('div', 'wmenu');
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'Your wallet');
  menu.hidden = true;
  const mAddr = el('code', 'wm-addr');
  const copy = el('button', 'wm-copy', 'Copy');
  copy.type = 'button';
  const top = el('div', 'wm-top');
  top.append(el('span', 'wm-dot'), mAddr, copy);
  const rows = el('dl', 'wm-bal');
  const row = (name) => { const d = el('div'); const v = el('dd', null, '…'); d.append(el('dt', null, name), v); rows.append(d); return v; };
  const vUsdc = row('USDC');
  const vEth = row('ETH');
  const vSpore = row('SPORE');
  const note = el('p', 'wm-note', 'Base, read live from the public RPC.');
  const explorer = el('a', 'wm-link', 'View on Basescan ↗');
  explorer.target = '_blank';
  explorer.rel = 'noopener';
  const out = el('button', 'btn btn-ghost btn-sm wm-out', 'Disconnect');
  out.type = 'button';
  // the Sporelink network (sbnet.js): signed in with this wallet or not
  const netRow = el('div', 'wm-net');
  const netText = el('span', null, '');
  const netBtn = el('button', 'link', '');
  netBtn.type = 'button';
  netRow.append(netText, netBtn);
  const drawNet = () => {
    const N = window.SLNET;
    netRow.hidden = !N;
    if (!N) return;
    const on = !!N.peek();
    netText.textContent = on ? 'Signed in to the network' : 'Not signed in to the network';
    netBtn.textContent = on ? 'Sign out' : 'Sign in';
  };
  netBtn.addEventListener('click', () => {
    const N = window.SLNET; if (!N) return;
    closeMenu();
    if (N.peek()) N.signOut(true); else N.signIn();
  });
  menu.append(el('div', 'wm-h', 'Your wallet'), top, rows, note, explorer, netRow, out);
  document.body.append(menu);

  let opener = null;
  const closeMenu = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    btns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (opener) opener.focus();
  };

  const rpc = (method, params) => fetch(RPC, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  }).then((r) => r.json()).then((j) => { if (j.error || typeof j.result !== 'string') throw new Error('rpc'); return BigInt(j.result === '0x' ? '0x0' : j.result); });
  const units = (v, dec, max) => {
    const s = v.toString().padStart(dec + 1, '0');
    const n = Number(`${s.slice(0, -dec)}.${s.slice(-dec)}`);
    return n.toLocaleString('en-US', { maximumFractionDigits: max, minimumFractionDigits: n > 0 && n < 1 ? Math.min(max, 2) : 0 });
  };
  const balances = (a) => {
    vUsdc.textContent = '…'; vEth.textContent = '…'; vSpore.textContent = '…';
    rpc('eth_call', [{ to: SPORE, data: `0x70a08231${a.slice(2).toLowerCase().padStart(64, '0')}` }, 'latest'])
      .then((v) => { vSpore.textContent = units(v, 18, 2); }).catch(() => { vSpore.textContent = 'not available'; });
    rpc('eth_call', [{ to: USDC, data: `0x70a08231${a.slice(2).toLowerCase().padStart(64, '0')}` }, 'latest'])
      .then((v) => { vUsdc.textContent = units(v, 6, 2); }).catch(() => { vUsdc.textContent = 'not available'; });
    rpc('eth_getBalance', [a, 'latest'])
      .then((v) => { vEth.textContent = units(v, 18, 6); }).catch(() => { vEth.textContent = 'not available'; });
  };

  const openMenu = (b) => {
    opener = b;
    mAddr.textContent = short(address);
    mAddr.title = address;
    explorer.href = EXPLORER + address;
    balances(address);
    drawNet();
    menu.hidden = false;
    const nav = document.querySelector('[data-nav]');
    const r = b.getBoundingClientRect();
    const inSheet = !!b.closest('[data-sheet]');
    const topPx = nav ? nav.getBoundingClientRect().bottom + 8 : 70;
    menu.style.top = `${Math.max(8, topPx)}px`;
    menu.style.right = inSheet || innerWidth < 640 ? '12px' : `${Math.max(12, innerWidth - r.right)}px`;
    b.setAttribute('aria-expanded', 'true');
    copy.focus();
  };

  copy.addEventListener('click', () => {
    navigator.clipboard.writeText(address || '').then(() => toast('Address copied'), () => toast('Select the address to copy it'));
  });
  out.addEventListener('click', () => {
    closeMenu();
    busy = true; draw();
    whenReady().then((a) => a.logout()).then(() => {
      const was = address;
      address = null; store.set(null); busy = false; draw(); toast('Wallet disconnected');
      if (was) document.dispatchEvent(new CustomEvent('sl-wallet', { detail: { address: null } }));
    }).catch(() => { busy = false; draw(); toast('Could not disconnect. Please try again.'); });
  });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target) && !e.target.closest('[data-wallet]')) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  addEventListener('resize', closeMenu);

  btns.forEach((b) => b.addEventListener('click', () => {
    if (busy) return;
    const close = document.querySelector('[data-sheet]:not([hidden]) [data-sheet-close]');
    if (b.closest('[data-sheet]') && close) close.click();
    if (address) { if (menu.hidden) openMenu(b); else closeMenu(); }
    else connect();
  }));

  window.SLW = {
    address: () => address,
    // connect a wallet (opens Privy's window); resolves with its address
    connect: () => new Promise((res, rej) => {
      if (address) { res(address); return; }
      connWaiters.push({ res, rej });
      if (!busy) connect();
    }),
    // ask the connected wallet to sign a text message (free, no transaction)
    sign: (message) => whenReady().then((a) => {
      if (!a.sign) throw new Error('This wallet cannot sign here.');
      return a.sign(message);
    }),
    // send SPORE on Base from the connected wallet (a tip); the wallet asks the person to approve it
    sendSpore: (to, amount) => whenReady().then((a) => {
      if (!a.sendSpore) throw Object.assign(new Error('This wallet cannot send here.'), { user: true });
      return a.sendSpore(to, amount);
    }),
  };

  draw();
  // Signed in on an earlier visit: confirm it with Privy in the background.
  if (address) {
    const later = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    later(() => load().catch(() => { /* keep showing the last address; the menu still works */ }));
  }
})();
