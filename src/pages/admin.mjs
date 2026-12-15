// Owner tools: unlisted. Everything is read live from the database and is visible only to the page owner,
// because the rules let only the owner read sign-ups and remove other people's network records.
// On usesporelink.com the owners are the wallets listed in Supabase (supabase/owners.sql); the page shows
// that file with the signed-in account filled in, for whoever runs the Supabase project.
import { readFileSync } from 'node:fs';
import { u, phero, alt, esc } from '../ui.mjs';

const OWNERS_SQL = readFileSync(new URL('../../supabase/owners.sql', import.meta.url), 'utf8');

const TABS = [
  ['waitlist', 'Update sign-ups'],
  ['projects', 'Project submissions'],
  ['creators', 'Creators'],
  ['groves', 'Groves'],
  ['runs', 'Run records'],
];

export default [{
  path: 'admin.html', title: 'Owner tools',
  desc: 'Owner-only tools for Sporelink: moderation of the network, and on the Claude page, sign-ups and project submissions.',
  body: () => `
${phero({ eb: 'Owner tools', a: 'Owner tools.', b: 'For this page’s owner.', lead: alt('Read and export update sign-ups and project submissions, and remove published agents, Groves or run records that break the rules. Nobody else can open this data.', 'Remove published agents, creator profiles, Groves or run records that break the rules. Only wallets listed as owners in the network’s database can do this.'), solo: true })}
<section class="rail sec adm" data-admin>
  <div class="callout" data-admin-no><p data-admin-msg>Checking who you are…</p>
    <p data-admin-signin hidden><button class="btn btn-fill" type="button" data-net-signin>Sign in with your wallet</button></p>
  </div>
  <div class="adm-setup" data-admin-setup hidden>
    <h3>Make this wallet an owner</h3>
    <p class="muted">Only someone who runs the Sporelink project in Supabase can do this. Open Supabase, then SQL Editor, then New query. Paste the SQL below and press Run, then reload this page.</p>
    <p class="muted">Your account ID: <code data-admin-uid></code></p>
    <div class="adm-bar"><button class="btn btn-ghost btn-sm" type="button" data-admin-copy>Copy SQL</button></div>
    <pre class="adm-sql" data-admin-sql>${esc(OWNERS_SQL)}</pre>
  </div>
  <div data-admin-yes hidden>
    <div class="filters adm-tabs" role="tablist">${TABS.map(([k, t], i) => `<button class="chipb${i ? '' : ' on'}" type="button" data-adm="${k}">${t} <span data-adm-n="${k}"></span></button>`).join('')}</div>
    <div class="adm-bar"><p class="muted" data-adm-count></p><button class="btn btn-ghost btn-sm" type="button" data-adm-csv>Export CSV</button></div>
    <div class="scroll"><table class="table adm-t" data-adm-table></table></div>
    <p class="srcnote">${alt('Live from this page’s database.', 'Live from the network’s database.')} Removing asks for a second click and cannot be undone.</p>
  </div>
</section>
<script src="${u('assets/js/admin.js')}" defer></script>`,
}];
