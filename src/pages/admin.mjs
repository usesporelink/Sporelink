// Owner tools: unlisted. Everything is read live from the database and is visible only to the page owner,
// because the rules let only the owner read sign-ups and remove other people's network records.
import { u, phero } from '../ui.mjs';

const TABS = [
  ['waitlist', 'Update sign-ups'],
  ['projects', 'Project submissions'],
  ['creators', 'Creators'],
  ['groves', 'Groves'],
  ['runs', 'Run records'],
];

export default [{
  path: 'admin.html', title: 'Owner tools',
  desc: 'Owner-only tools for this Sporelink page: sign-ups, project submissions and moderation of the network.',
  body: () => `
${phero({ eb: 'Owner tools', a: 'Owner tools.', b: 'For this page’s owner.', lead: 'Read and export update sign-ups and project submissions, and remove published agents, Groves or run records that break the rules. Nobody else can open this data.', solo: true })}
<section class="rail sec adm" data-admin>
  <div class="callout" data-admin-no><p data-admin-msg>Checking who you are…</p></div>
  <div data-admin-yes hidden>
    <div class="filters adm-tabs" role="tablist">${TABS.map(([k, t], i) => `<button class="chipb${i ? '' : ' on'}" type="button" data-adm="${k}">${t} <span data-adm-n="${k}"></span></button>`).join('')}</div>
    <div class="adm-bar"><p class="muted" data-adm-count></p><button class="btn btn-ghost btn-sm" type="button" data-adm-csv>Export CSV</button></div>
    <div class="scroll"><table class="table adm-t" data-adm-table></table></div>
    <p class="srcnote">Live from this page’s database. Removing asks for a second click and cannot be undone.</p>
  </div>
</section>
<script src="${u('assets/js/admin.js')}" defer></script>`,
}];
