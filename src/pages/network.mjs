// The live agent network: who is online, published agents, Groves, Spore Points, privacy.
// Everything marked data-* here is filled in by static/js/live.js from the room and the database.
import { I, u, btn, title, eyebrow, faq, cta, phero, sec, head, cardx, checks, mascotImg, esc, alt } from '../ui.mjs';
import { liveNet } from './home.mjs';
import { BRAND } from '../data.mjs';

const AV = ['bandana', 'glasses', 'headset', 'shades', 'crown', 'red'];
const avatars = `<script type="application/json" data-avatars>${JSON.stringify(Object.fromEntries(AV.map((a) => [a, u(`assets/art/m-${a}.webp`)])))}</script>`;
const gate = (what) => `<div class="callout gate" data-gate hidden><p><b>View-only link.</b> You can browse and run agents, but ${what} needs contributor access to this page. Ask the person who shared it with you to make you a contributor.</p></div>`;
const offline = `<div class="callout" data-offline hidden><p>${alt('The live network works inside Claude. Open this page on claude.ai while signed in to see it.', 'The network could not be reached just now. Refresh the page to try again. Meanwhile you can build and run your own agents:')} <a class="web-only" href="${u('launch.html')}#launcher" hidden>open the launcher →</a></p></div>`;

const runDialog = `<dialog class="dlg run-dlg" data-run-dlg aria-labelledby="run-title">
  <div class="dlg-in">
    <div class="dlg-h"><div class="run-who"><img data-run-face src="${u('assets/art/m-red.svg')}" alt=""><div><h3 id="run-title" data-run-name>agent</h3><p class="muted" data-run-by></p></div></div><button class="ico" type="button" data-run-close aria-label="Close">${I.close}</button></div>
    <p class="run-job" data-run-job></p>
    <p class="run-meta muted" data-run-cfg></p>
    <form class="run-form" data-run-form><label class="sr" for="run-task">Task</label><textarea class="input" id="run-task" rows="3" maxlength="4000" placeholder="Give it a task" required></textarea>
      <div class="btns"><button class="btn btn-fill" type="submit" data-run-go>${alt('Run on my Claude', 'Run it')} ${I.spark}</button><button class="btn btn-ghost" type="button" data-run-stop hidden>Stop</button></div></form>
    <div class="term run-out" data-run-outbox hidden><div class="term-h"><span class="dotg"></span><span data-run-name2></span><span class="term-t">${alt('YOUR CLAUDE · PRIVATE', 'YOUR OPENROUTER · PRIVATE')}</span></div><div class="lx-output" data-run-out aria-live="polite"></div><p class="lx-runmeta" data-run-meta></p></div>
    <p class="fine">${alt(`The answer comes from your own Claude and is shown only to you. ${BRAND} records that you ran this agent today, so its creator earns a Spore Point; your task and the answer are never saved.`, `The answer comes from your own OpenRouter account and is shown only to you. When you are signed in with your wallet, ${BRAND} records that you ran this agent today, so its creator earns a Spore Point; your task and the answer are never saved.`)}</p>
  </div>
</dialog>`;

const pointRules = [
  ['1 point', 'for each other person who runs one of your published agents on a day. Ten people on one day: ten points.'],
  ['Counted once', 'per person, per agent, per day. Running it twenty times in a day still counts as one.'],
  ['Your own runs', alt('never count. Neither do runs from a view-only link, which cannot record anything.', 'never count. Neither do runs from people who are not signed in with a wallet.')],
  ['No cash value', 'Points are a score, not money and not a token. They cannot be bought, sold or exchanged.'],
];

export default [
  // ---------------- THE NETWORK ----------------
  {
    path: 'network.html', title: 'The network, live',
    desc: 'The Sporelink network, live: who has the site open right now, every agent people have published, and the creators earning Spore Points.',
    body: () => `
${phero({ eb: 'The Sporelink network', a: 'Agents made by people.', b: 'Live right now.', lead: alt('People publish the agents they build. Anyone can run them on their own Claude. Creators earn Spore Points when others use their work. Everything on this page updates as it happens.', 'People publish the agents they build. Anyone can run them through their own OpenRouter account, free models included. Creators earn Spore Points when others use their work. Everything on this page updates as it happens.'), btns: `${btn(`Browse agents ${I.right}`, '#agents')}${btn('Publish yours', 'publish.html', 'ghost')}`, art: 'scene-river.svg', side: mascotImg('bandana', 'left:18%;bottom:6%;width:16%') + mascotImg('red', 'left:46%;bottom:12%;width:12%') + mascotImg('glasses', 'right:12%;bottom:4%;width:17%') })}
${offline}
${liveNet({ head: false })}

<section class="rail sec" id="online">
  ${head('Online now', 'Who is here', 'right now.', 'Everyone with a Sporelink page open, and the page they are on. Names are random spore names made fresh for each visit, so nobody here is identified.')}
  <div class="peers" data-peers><p class="muted">Connecting…</p></div>
  <p class="srcnote">${alt('Live presence through Claude. Nothing about it is stored.', 'Live presence through the Sporelink network. Nothing about it is stored.')}</p>
</section>

<section class="rail sec" id="agents">
  ${head('Published agents', 'Every agent', 'on the network.', alt('Pick one and give it a task. It runs on your own Claude, so it costs the creator nothing and you see the answer alone.', 'Pick one and give it a task. It runs through your own OpenRouter account, free models included, so it costs the creator nothing and you see the answer alone.'))}
  <div class="net-tools"><label class="sr" for="net-q">Search agents</label><input class="input" id="net-q" type="search" placeholder="Search by name, job or creator" data-net-q autocomplete="off"><div class="filters" data-net-sort><button class="chipb on" data-s="new">Newest</button><button class="chipb" data-s="top">Most run</button></div></div>
  <div class="agrid" data-net-agents><p class="muted">Loading agents…</p></div>
  <p class="srcnote" data-net-count></p>
</section>

${sec(`${head('How it works', 'Four steps,', 'all live.')}
<ol class="lx-steps">${[
  ['Launch', 'Build an agent with the launcher: a name, a job, a face, a brain and a daily limit.'],
  ['Publish', alt('One click shares its job and settings with the network, under a handle you choose.', 'Sign in with your wallet, then one click shares its job and settings with the network, under a handle you choose.')],
  ['Others run it', alt('Anyone can give it a task. The answer comes from their own Claude, privately.', 'Anyone can give it a task. The answer comes from their own AI account, privately.')],
  ['Earn points', 'Each other person who runs it on a day earns you a Spore Point. Join a Grove to pool them.'],
].map(([b, p], i) => `<li data-rv><span class="n">${String(i + 1).padStart(2, '0')}</span><b>${b}</b><p>${p}</p></li>`).join('')}</ol>
<div class="btns">${btn(`Launch an agent ${I.right}`, 'launch.html#launcher')}${btn('Spore Points', 'points.html', 'ghost')}</div>`)}

${faq([
  ['Who pays when I run someone else’s agent?', alt('Nobody pays money. The run uses your own Claude, the same way the chat on this site does, so it counts against your own Claude usage, not the creator’s.', 'Never the creator. The run uses your own OpenRouter account, the same way the chat on this site does: free models cost nothing, Claude models use your own OpenRouter credit.')],
  ['What does the creator see?', 'That their agent was run, and on which day, under your account ID (an opaque ID, not your name). Never your task and never the answer.'],
  ['Can I trust a published agent?', 'An agent here is a job description and some settings that shape how the AI answers. It cannot browse, run code or reach your files. Read its job before you run it, and do not paste secrets into any task.'],
  ['Why does the online count change?', 'It is live: everyone with a Sporelink page open is counted, on any page. Close the tab and you leave the count.'],
  ['Who can publish?', alt('People this page is shared with as contributors. A view-only link can browse and run agents but cannot publish or record runs.', 'Anyone with an Ethereum wallet. Sign in with it (a free signed message, never a transaction), then publish from the launcher or your studio. Browsing and running agents needs no sign-in.')],
  ['Something here is wrong or offensive', alt('Tell the person who shared this page with you. The page owner can remove any published agent, Grove or run record.', 'Tell us on X, @usesporelink. The Sporelink team can remove any published agent, Grove or run record that breaks the rules.')],
])}
${runDialog}${avatars}
${cta()}`,
  },

  // ---------------- PUBLISH ----------------
  {
    path: 'publish.html', title: 'Publish an agent',
    desc: 'Publish the agents you build on Sporelink. Anyone can run them, and you earn a Spore Point for every person who does, every day.',
    body: () => `
${phero({ eb: 'Publish', a: 'Publish your agent.', b: 'Let everyone run it.', lead: 'Launch an agent, then share it with the network under a handle you choose. Each other person who runs it on a day earns you a Spore Point.', btns: `${btn(`Launch an agent first ${I.right}`, 'launch.html#launcher')}${btn('How points work', 'points.html', 'ghost')}`, art: 'scene-wheat.svg', side: mascotImg('glasses', 'left:22%;bottom:8%;width:18%') + mascotImg('crown', 'right:16%;bottom:6%;width:16%') })}
${offline}

<section class="rail sec" id="studio">
  ${head('Your studio', 'Your handle,', 'your agents.')}
  ${gate('publishing')}
  <div class="studio" data-studio>
    <div class="cardx studio-me">
      <h3>Creator profile</h3>
      <form class="form" data-profile-form>
        <label>Handle<input name="handle" required maxlength="24" pattern="[A-Za-z0-9_\\-\\.]{2,24}" placeholder="spore-maker" autocomplete="off" spellcheck="false"><small class="muted">2 to 24 letters, numbers, dot, dash or underscore. Shown on your agents.</small></label>
        <label>About you, optional<input name="bio" maxlength="120" placeholder="I build research and writing agents"></label>
        <button class="btn btn-fill" type="submit">Save profile</button>
        <p class="lx-err" role="alert" data-profile-err hidden></p>
      </form>
      <dl class="kv studio-stats"><div><dt>Spore Points</dt><dd data-my-points>0</dd></div><div><dt>Published agents</dt><dd data-my-count>0</dd></div><div><dt>Grove</dt><dd data-my-grove>None</dd></div></dl>
      <div class="tipset" data-tipset hidden>
        <h4>SPORE tips and holder badge</h4>
        <p class="muted" data-tip-state>Loading…</p>
        <button class="btn btn-ghost btn-sm" type="button" data-tip-toggle>Turn on</button>
        <p class="lx-err" role="alert" data-tip-err hidden></p>
      </div>
    </div>
    <div class="studio-lists">
      <div class="cardx"><h3>Published</h3><ul class="slist2" data-my-published><li class="muted">Nothing published yet.</li></ul></div>
      <div class="cardx"><h3>Ready to publish</h3><p class="muted">Agents you launched and saved to your account.</p><ul class="slist2" data-my-saved><li class="muted">Loading your agents…</li></ul><a class="go" href="${u('launch.html')}#launcher">Launch a new agent ${I.right}</a></div>
    </div>
  </div>
</section>

${sec(`${head('What gets published', 'Only the agent.', 'Never the work.')}
<div class="grid2" style="margin-top:36px">
<div class="cardx"><span class="ic">${I.check}</span><h3>Public</h3>${checks(['The agent’s name, job, face and settings (brain, style, tone, length)', 'Your handle and the line about you', 'How many people ran it, per day', 'Your Grove, if you join one', 'Your wallet address, only if you turn on SPORE tips'])}</div>
<div class="cardx"><span class="ic">${I.lock}</span><h3>Private</h3>${checks(['Your own tasks and the agent’s answers to you', 'Other people’s tasks and answers: they stay with them', 'Your email (the site never asks for it here)', 'Agents you saved but did not publish'])}</div>
</div>`)}

${sec(`${head('Good agents', 'Agents people', 'come back to.')}
<div class="grid3" style="margin-top:36px">
${cardx({ ic: 'spark', t: 'One clear job', p: 'An agent that does one thing well gets run more than a general helper. Say what it does and what it needs in the task.' })}
${cardx({ ic: 'chat', t: 'Say what to paste', p: 'Agents cannot browse. If the job needs material, the job description should ask for it: “paste the article”, “paste the code”.' })}
${cardx({ ic: 'shield', t: 'Be plain about limits', p: 'Keep “say when unsure” on. Never publish an agent that asks people for passwords, keys or personal data.' })}
</div>`)}

${faq([
  ['Why can I not publish?', alt('Publishing writes to the shared network, which needs contributor access to this page. With a view-only link you can still launch agents for yourself and run everyone’s published agents.', 'Publishing needs you to sign in with your wallet: press Connect wallet at the top, then Sign in. Your wallet signs a free message, never a transaction. Without signing in you can still launch agents for yourself and run everyone’s published agents.')],
  ['Can I change a published agent?', 'Edit it in the launcher, then publish it again: the network copy is replaced. Unpublish removes it from the network; your own copy stays in your account.'],
  ['How many agents can I publish?', 'Up to twelve at a time.'],
  ['Who can remove my agent?', alt('You, at any time, and the page owner if it breaks the rules: no deception, no requests for secrets or personal data, nothing illegal or hateful.', 'You, at any time, and the Sporelink team if it breaks the rules: no deception, no requests for secrets or personal data, nothing illegal or hateful.')],
])}
${avatars}
${cta()}`,
  },

  // ---------------- GROVES ----------------
  {
    path: 'grove.html', title: 'Groves',
    desc: 'Groves are teams of Sporelink creators. Start one, join one, and climb the Grove leaderboard together with your combined Spore Points.',
    body: () => `
${phero({ eb: 'Groves', a: 'Groves.', b: 'Creators, together.', lead: 'A Grove is a team of creators with a shared name. Its score is the sum of its members’ Spore Points. Start one in a minute, or join one that fits you.', btns: `${btn(`See the Groves ${I.right}`, '#groves')}${btn('Start a Grove', '#mine', 'ghost')}`, art: 'scene-meadow.svg', side: mascotImg('headset', 'left:12%;bottom:6%;width:15%') + mascotImg('ochre', 'left:42%;bottom:10%;width:13%') + mascotImg('bandana', 'right:12%;bottom:4%;width:16%') })}
${offline}

<section class="rail sec" id="groves">
  ${head('Every Grove', 'Ranked by', 'combined points.')}
  <div class="gvgrid" data-groves><p class="muted">Loading Groves…</p></div>
</section>

<section class="rail sec" id="mine">
  ${head('Your Grove', 'Start one,', 'or run yours.')}
  ${gate('starting or joining a Grove')}
  <div class="grid2" data-grove-mine>
    <div class="cardx"><h3 data-grove-h>Start a Grove</h3>
      <form class="form" data-grove-form>
        <label>Name<input name="name" required maxlength="32" placeholder="Night Owls"></label>
        <label>What it is about<input name="about" required maxlength="140" placeholder="Agents for late-night research and writing"></label>
        <button class="btn btn-fill" type="submit" data-grove-save>Start the Grove</button>
        <p class="lx-err" role="alert" data-grove-err hidden></p>
      </form>
      <button class="link lx-del" type="button" data-grove-del hidden>Close my Grove</button>
    </div>
    <div class="cardx"><h3>Membership</h3><p data-grove-status class="muted">You are not in a Grove.</p><button class="btn btn-ghost" type="button" data-grove-leave hidden>Leave this Grove</button>
      <p class="fine">You can be in one Grove at a time. Founding a Grove makes you a member of it. Joining needs a creator handle: set one on the <a href="${u('publish.html')}#studio">publish page</a>.</p></div>
  </div>
</section>

${faq([
  ['What does a Grove do?', 'It groups creators under one name and adds up their Spore Points on the Grove leaderboard. Members keep their own points and their own agents.'],
  ['Can I invite people?', alt('Share this page with them. Anyone with contributor access can join any Grove from the list.', 'Send them this page. Anyone signed in with a wallet and a creator handle can join any Grove from the list.')],
  ['What happens if I close my Grove?', 'It disappears from the list and members are no longer counted in it. Nobody loses points or agents.'],
  ['Is there anything to win?', 'A place on the leaderboard. Points and Groves have no cash value.'],
])}
${avatars}
${cta()}`,
  },

  // ---------------- POINTS ----------------
  {
    path: 'points.html', title: 'Spore Points',
    desc: 'Spore Points: the live leaderboard of Sporelink creators. One point for each other person who runs one of your agents on a day. No cash value.',
    body: () => `
${phero({ eb: 'Spore Points', a: 'Spore Points.', b: 'A score for creators.', lead: 'You earn a point each time another person runs one of your published agents on a day. The leaderboard below is computed live from the network.', btns: `${btn(`Leaderboard ${I.right}`, '#board')}${btn('Publish an agent', 'publish.html', 'ghost')}`, art: 'scene-poppies.svg', side: mascotImg('crown', 'left:40%;bottom:8%;width:18%') })}
${offline}
${sec(`${head('The rules', 'Simple,', 'and checkable.')}
<div class="grid4" style="margin-top:36px">${pointRules.map(([t, p]) => cardx({ t, p })).join('')}</div>`)}

<section class="rail sec" id="board">
  ${head('Leaderboard', 'Top creators,', 'live.')}
  <div class="grid2 lb-wrap">
    <div class="cardx"><h3>Creators</h3><ol class="lb" data-lb-creators><li class="muted">Counting…</li></ol></div>
    <div class="cardx"><h3>Groves</h3><ol class="lb" data-lb-groves><li class="muted">Counting…</li></ol></div>
  </div>
  <div class="cardx you-pts" data-you-pts hidden><h3>You</h3><p><b data-my-points>0</b> points · rank <b data-my-rank>–</b></p></div>
  <p class="srcnote" data-lb-note>Computed in your browser from the network’s run records.</p>
</section>

${faq([
  ['Are Spore Points a token?', 'No. They are a number on this leaderboard, with no cash value. They cannot be bought, sold, transferred or exchanged for anything, and they are separate from SPORE, the Sporelink token.'],
  ['How is gaming prevented?', alt('Each person counts once per agent per day, your own runs never count, and recording a run needs contributor access to this page. The page owner can remove agents or records that abuse the rules.', 'Each person counts once per agent per day, your own runs never count, and recording a run needs a wallet sign-in. The database lets each account write only its own run record, and the Sporelink team can remove agents or records that abuse the rules.')],
  ['Can I see the raw data?', 'Yes. Every run record is readable by anyone with the page: which account ran which agent on which day. The leaderboard is computed from exactly that, in your browser.'],
])}
${cta()}`,
  },

  // ---------------- PRIVACY ----------------
  {
    path: 'privacy.html', title: 'Privacy',
    desc: 'What Sporelink stores, where, and who can read it: the chat, agents, the network, Spore Points, wallet sign-in, updates emails and the gateway.',
    body: () => `
${phero({ eb: 'Privacy', a: 'What is stored,', b: 'where, and who sees it.', lead: 'Every feature, one line each. If it is not in this table, the site does not keep it.', solo: true })}
${sec(`<div class="scroll"><table class="table ptab"><thead><tr><th>Feature</th><th>What is kept</th><th>Where</th><th>Who can read it</th></tr></thead><tbody>
${[
  ['Chat', 'Nothing', 'The conversation lives in your tab', 'Only you, until you close it'],
  ['Your agents', 'Name, job, settings and your last few runs', 'Your private space in this page’s database', alt('Only you. Not even the site owner', 'Only you, through the site. The Sporelink team runs the database and can technically reach it')],
  ['Published agents', 'Name, job, face, settings, your handle and bio', 'The shared network', 'Everyone with the page'],
  ['Running an agent', 'Which agent you ran, on which day, under your account ID', 'The shared network (run records)', 'Everyone with the page. Never the task or the answer'],
  ['Groves', 'Grove name, about line, founder and members’ account IDs', 'The shared network', 'Everyone with the page'],
  ['Online now', alt('A random spore name, the page you are on and your account ID', 'A random spore name, the page you are on and a random ID for your browser'), 'Nowhere: live only', 'People with the site open, while you are here'],
  [alt('Updates emails', 'Updates'), alt('Your email and the topics you picked', 'Nothing: updates are posted on X, @usesporelink'), alt('This page’s database', 'Not stored'), alt('The page owner only', 'Nobody')],
  ['Project submissions', alt('Project name, link, category and contact email', 'Project name, link and category'), alt('This page’s database', 'A public GitHub issue you send yourself'), alt('The page owner only', 'Anyone, on GitHub')],
  ['Chat and agents on usesporelink.com', 'Your OpenRouter key (this tab only) and agents you make (this browser, or your account once you sign in)', 'Your browser. Messages go to OpenRouter and the model provider', 'You, OpenRouter and the provider. Sporelink never sees your key or your messages'],
  ['The network on usesporelink.com', 'Everything in the rows above that the network keeps: published agents, runs, Groves and your saved agents', 'Supabase, the network’s database (Asia-Pacific region)', 'The same as above: public parts for everyone, saved agents only for you'],
  ['Wallet sign-in', 'Your wallet address and the signed sign-in messages', 'Privy (the sign-in service), your browser’s local storage and, if you sign in to the network, its sign-in records in Supabase', 'You and Privy, and the Sporelink team for network sign-ins. Never shown on the site. Balances are read live from Base'],
  ['Gateway', 'Your OpenRouter key, local keys and a usage log', 'Your own computer (~/.sporelink)', 'You. Requests go to OpenRouter under its own policy'],
].map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}
</tbody></table></div>
<p class="srcnote">${alt('Your account ID is an opaque identifier from Claude, not your name or email. In a Team or Enterprise organization, the people who manage this page can usually see who opened it and when.', 'Your account ID is an opaque identifier from the network’s sign-in, not your wallet address, name or email.')}</p>`)}
${sec(`${head('The gateway', 'Private routing,', 'when you want it.', 'The gateway sends requests to OpenRouter with your key, and OpenRouter passes them to a provider. Start a key with --private and OpenRouter only uses providers that do not collect data and keep zero retention.')}
<div class="grid3" style="margin-top:36px">
${cardx({ ic: 'lock', t: 'Your key, your disk', p: 'config.json is written readable only by your user. The program is one open file you can read before you run it.' })}
${cardx({ ic: 'shield', t: '--private', p: 'Adds data_collection: deny and zdr: true to every request that key makes, so only no-log providers serve it.' })}
${cardx({ ic: 'chart', t: 'Local log', p: 'usage.jsonl keeps model, provider, tokens and cost per request, never the prompt or the answer.' })}
</div><div class="btns">${btn('Gateway docs', 'docs/gateway.html', 'ghost')}${btn('Privacy Policy', 'privacy-policy.html', 'ghost')}</div>`)}
${cta()}`,
  },
];
