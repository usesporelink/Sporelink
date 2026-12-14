/* Owner tools: read and moderate this page's shared data. Only the page owner gets past the check,
   and the database rules refuse everyone else anyway. Values are always set as text. */
// this file sits above live.js on the page, so it starts once every deferred script has run
document.addEventListener('DOMContentLoaded', () => {
  const SL = window.SL; const root = document.querySelector('[data-admin]'); if (!SL || !root) return;
  const { $, $$, use, toast } = SL;
  const no = $('[data-admin-no]', root), msg = $('[data-admin-msg]', root), yes = $('[data-admin-yes]', root);
  const table = $('[data-adm-table]', root), count = $('[data-adm-count]', root), csvB = $('[data-adm-csv]', root);
  const when = (t) => { const d = new Date(typeof t === 'number' ? t : Date.parse(t)); return isNaN(d) ? '' : d.toISOString().slice(0, 16).replace('T', ' '); };
  const str = (v, n = 300) => (v == null ? '' : String(typeof v === 'object' ? JSON.stringify(v) : v)).slice(0, n);
  const data = { waitlist: [], projects: [], creators: [], groves: [], runs: [] };
  let db = null, tab = 'waitlist';
  // one row per record; each view names its columns and what a removal takes away
  const VIEWS = {
    waitlist: { cols: ['Email', 'Topics', 'Signed up', 'Account'], row: (d) => [d.email, (d.lists || []).join(' '), when(d.at), d.id], path: (d) => [`waitlist/${d.id}`] },
    projects: { cols: ['Project', 'Category', 'Link', 'Contact', 'Sent', 'Account'], row: (d) => [d.name, d.cat, d.url, d.email, when(d.at), d.id], path: (d) => [`projects/${d.id}`] },
    creators: {
      cols: ['Handle', 'Agent', 'Job', 'Published', 'Account'],
      rows: () => data.creators.flatMap((c) => { const ag = Object.entries(c.agents || {}); return ag.length ? ag.map(([aid, a]) => ({ ...c, aid, a })) : [{ ...c, aid: '', a: null }]; }),
      row: (r) => [`@${str(r.handle, 24)}`, r.a ? r.a.name : '(no agents)', r.a ? r.a.job : r.bio, r.a ? when(r.a.at) : when(r.updated), r.id],
      path: (r) => (r.aid ? [`creators/${r.id}`, r.aid] : [`creators/${r.id}`]), label: (r) => (r.aid ? 'Remove agent' : 'Remove profile'),
    },
    groves: { cols: ['Grove', 'About', 'Started', 'Founder'], row: (d) => [d.name, d.about, when(d.at), d.id], path: (d) => [`groves/${d.id}`] },
    runs: { cols: ['Runner', 'Records', 'Latest', 'Updated'], row: (d) => [d.id, (d.log || []).length, (d.log || []).slice(-1)[0] || '', when(d.updated)], path: (d) => [`runs/${d.id}`] },
  };
  const rowsOf = (k) => (VIEWS[k].rows ? VIEWS[k].rows() : data[k]);
  const takeAway = async (path, aid) => {
    if (aid) {
      const s = await db.doc(path).get(); if (!s.exists) return;
      const d = { ...s.data(), agents: { ...(s.data().agents || {}) } }; delete d.agents[aid];
      await db.doc(path).set(d);
    } else await db.doc(path).delete();
  };
  const draw = () => {
    const v = VIEWS[tab], rows = rowsOf(tab);
    $$('[data-adm-n]', root).forEach((s) => { s.textContent = `(${rowsOf(s.dataset.admN).length})`; });
    count.textContent = `${rows.length} ${rows.length === 1 ? 'record' : 'records'}`;
    csvB.hidden = !rows.length;
    table.textContent = '';
    const head = table.createTHead().insertRow();
    [...v.cols, ''].forEach((c) => { const th = document.createElement('th'); th.textContent = c; head.appendChild(th); });
    const body = table.createTBody();
    if (!rows.length) { const td = body.insertRow().insertCell(); td.colSpan = v.cols.length + 1; td.className = 'muted'; td.textContent = 'Nothing here yet.'; return; }
    rows.forEach((r) => {
      const tr = body.insertRow();
      v.row(r).forEach((c) => { tr.insertCell().textContent = str(c); });
      const b = document.createElement('button'); b.type = 'button'; b.className = 'link lx-del'; const label = v.label ? v.label(r) : 'Remove'; b.textContent = label;
      b.addEventListener('click', async () => {
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Click again'; setTimeout(() => { delete b.dataset.sure; b.textContent = label; }, 4000); return; }
        b.disabled = true;
        try { const [path, aid] = v.path(r); await takeAway(path, aid); toast('Removed'); }
        catch (e) { toast(`Could not remove it: ${str(e && (e.code || e.message), 80)}`); b.disabled = false; }
      });
      tr.insertCell().appendChild(b);
    });
  };
  $$('[data-adm]', root).forEach((b) => b.addEventListener('click', () => { tab = b.dataset.adm; $$('[data-adm]', root).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  csvB.addEventListener('click', async () => {
    const v = VIEWS[tab], rows = rowsOf(tab);
    // a leading = + - @ would make a spreadsheet run the cell as a formula
    const cell = (c) => { let s = str(c, 5000); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const text = [v.cols, ...rows.map(v.row)].map((r) => r.map(cell).join(',')).join('\n');
    const dl = await use('downloads');
    if (!dl) { toast('Saving files is not available in this view.'); return; }
    try { await dl.save({ filename: `sporelink-${tab}-${new Date().toISOString().slice(0, 10)}.csv`, data: text }); } catch (e) { if (!e || e.code !== 'declined') toast('Could not save the file.'); }
  });
  (async () => {
    const user = await use('user');
    if (!user) { msg.textContent = 'Owner tools work inside Claude: open this page on claude.ai while signed in.'; return; }
    let owner = false; try { owner = await user.isOwner(); } catch (e) { owner = false; }
    if (!owner) { msg.textContent = 'This page is only for the owner of this Sporelink page. There is nothing to see here.'; return; }
    db = await use('db');
    if (!db) { msg.textContent = 'The database is not available right now. Reload to try again.'; return; }
    no.hidden = true; yes.hidden = false; draw();
    Object.keys(data).forEach((k) => db.collection(k).onSnapshot((snap) => { data[k] = snap.docs.map((d) => ({ ...d.data(), id: d.id })); draw(); }, (e) => { console.warn('[sporelink admin]', k, e); }));
  })();
});
