// Ecosystem directory, integration guides for the gateway, and the get-started page.
import { INTEGRATIONS, INT_GROUPS, BRAND, PORT } from '../data.mjs';
import { MARKET } from '../real.mjs';
import { I, u, btn, title, eyebrow, cta, phero, sec, cardx, code, mascotImg, toolBadge, esc, alt } from '../ui.mjs';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------------- integration guides ----------------
function integrationPage(it) {
  const steps = [];
  const quick = it.cmd && /^sporelink /.test(it.cmd);
  steps.push(['Start your gateway', `Download the ${BRAND} Gateway, add your OpenRouter key and start it. It listens on port ${PORT}.`, code(['$ sporelink login', '$ sporelink start --detach'], { label: 'Terminal' }) + `<p><a class="link" href="${u('gateway.html')}#download">Download and install the gateway ${I.right}</a></p>`]);
  steps.push(['Make a key for this tool', 'A separate key lets you see and cap what this tool spends. Copy the sl-… key it prints.', code([`$ sporelink keys add ${it.slug} --budget 5`], { label: 'Terminal' })]);
  if (quick) steps.push(['The quick way', `One command starts ${esc(it.name)} already pointed at the gateway, and starts the gateway if it is not running. <code>SPORELINK_KEY</code> picks the key.`, code([`$ SPORELINK_KEY=${it.slug} ${it.cmd}`], { label: 'Terminal' })]);
  else if (it.cmd) steps.push(['Install the library', '', code([`$ ${it.cmd}`], { label: 'Terminal' })]);
  if (it.env) steps.push([quick ? 'Or set it up yourself' : 'Set the key', 'Put your key in the environment.', code(it.env.map((e) => `$ export ${e.replace('sl-your-local-key', '"sl-…"')}`), { label: 'Shell' })]);
  if (it.cfg) {
    const term = it.cfg.file === 'terminal';
    steps.push([term ? 'Send a request' : `Configure ${esc(it.cfg.file)}`, term ? 'With your key in SPORELINK_API_KEY:' : `Add the gateway as a provider in <code>${esc(it.cfg.file)}</code>.`, code(it.cfg.body.split('\n'), { label: it.cfg.file })]);
  }
  if (it.run) steps.push(['Run it', '', code([`$ ${it.run}`], { label: 'Terminal' })]);
  steps.push(['Check it worked', 'Every request is logged on your disk with its model, provider, tokens and cost.', code(['$ sporelink usage --days 1'], { label: 'Terminal' })]);
  return {
    path: `integrations/${it.slug}.html`, title: `${it.name} with the Sporelink Gateway`, desc: it.desc,
    body: () => `<section class="rail sec"><div style="max-width:780px">
      <p class="crumbs"><a href="${u('integrations.html')}">Integrations</a> / <span>${esc(it.group)}</span></p>
      <div class="row" style="gap:14px;margin-bottom:18px">${toolBadge(it.slug, 40)}<span class="tagline">${it.min} min setup</span></div>
      ${title(it.name, 'with the Sporelink Gateway.', 'h1')}<p class="lead">${it.desc}</p>
      <div class="prose" style="margin-top:40px">${steps.map(([h, p, c], i) => `<h2>${i + 1}. ${h}</h2>${p ? `<p>${p}</p>` : ''}${c}`).join('')}
      ${it.note ? `<div class="callout"><p>${it.note}</p></div>` : ''}
      <h2>Troubleshooting</h2><ul>
        <li><strong>Connection refused:</strong> the gateway is not running. <code>sporelink status</code> tells you; start it with <code>sporelink start --detach</code>.</li>
        <li><strong>401:</strong> the tool is not sending a key the gateway knows. Check <code>sporelink keys</code>.</li>
        <li><strong>402:</strong> that key’s daily budget is spent. Raise it, or wait until midnight UTC.</li>
        <li><strong>Model not found:</strong> use an OpenRouter model ID. <code>sporelink models &lt;search&gt;</code> lists them with prices.</li>
        <li><strong>OpenRouter errors (insufficient credits, rate limits):</strong> passed through as they are. Check your balance with <code>sporelink status</code>.</li>
      </ul></div>
      <div class="dnext"><a href="${u('integrations.html')}"><small>Back</small><b>All integrations</b></a><a href="${u('docs/gateway-api.html')}"><small>Reference</small><b>Gateway API</b></a></div>
    </div></section>${cta()}`,
  };
}

export default [
  // ---------------- ECOSYSTEM ----------------
  {
    path: 'ecosystem.html', title: 'Ecosystem', desc: 'Everything that makes up Sporelink today, and the projects people build with it.',
    body: () => `
${phero({ eb: 'Ecosystem', a: 'The Sporelink', b: 'ecosystem.', lead: 'Every part of Sporelink you can use today, and a place to add what you build with it.', btns: `${btn(`Browse the network ${I.right}`, 'network.html')}${btn('Add your project', '#submit', 'ghost')}`, art: 'scene-pond.svg', side: mascotImg('bandana', 'left:10%;bottom:4%;width:16%') + mascotImg('glasses', 'left:38%;bottom:8%;width:16%') + mascotImg('ochre', 'right:10%;bottom:4%;width:16%') })}
${sec(`${eyebrow('Directory')}${title('What you can use,', 'today.')}
<div class="filters" data-filters="#eco-list">${['all', 'On the site', 'On your computer', 'Data'].map((c, i) => `<button class="chipb${i ? '' : ' on'}" data-f="${c === 'all' ? 'all' : slugify(c)}">${c === 'all' ? 'All' : c}</button>`).join('')}</div>
<div class="grid3" id="eco-list">${[
  ['Live network', `Who is online, every published agent, and runs ${alt('on your own Claude', 'through your own OpenRouter account')}.`, 'On the site', 'network.html'],
  ['Agent launcher', `Build an agent with a job and a daily limit, run it ${alt('on Claude', 'with Claude or a free model')} and keep it in your account.`, 'On the site', 'launch.html'],
  ['Publishing and Spore Points', 'Share your agents and earn a point for every person who runs one, every day.', 'On the site', 'publish.html'],
  ['Groves', 'Teams of creators with a shared name and a combined score.', 'On the site', 'grove.html'],
  ['Sporelink chat', 'Ask anything and get a streamed answer from Claude.', 'On the site', 'index.html#chat'],
  ['Sporelink Gateway', 'Your own AI router: keys, budgets and routing for every tool, through OpenRouter with your key.', 'On your computer', 'gateway.html'],
  ['Desktop app', 'The site in its own window, with a control panel for the gateway.', 'On your computer', 'desktop.html'],
  ['Live prices', `The cheapest provider price for all ${MARKET.models} models in the market.`, 'Data', 'prices.html'],
  ['SporeStats', 'The model market and Robinhood Chain, including USDG, in real numbers.', 'Data', 'stats.html'],
].map(([t, p, c, h]) => cardx({ t, p, meta: c, cat: slugify(c), href: h, go: 'Open' })).join('')}</div>`)}
<section class="rail sec" id="submit"><div class="split2" style="align-items:start"><div>${eyebrow('Your project')}${title('Built something?', 'Add it.')}<p class="lead">A tool that runs on the gateway, a useful published agent, a dashboard for the network: send it in and we will review it for this directory.</p><p class="lead">No API-key resale, no shared subscription credentials, nothing that asks people for secrets.</p></div>
<div><form class="form" data-form="eco"><label>Project name<input name="name" required maxlength="80" placeholder="Acme Router"></label><label>Category<select name="cat"><option>Tool on the gateway</option><option>Published agent</option><option>Dashboard or explorer</option><option>Integration</option><option>Other</option></select></label><label>Link<input name="url" type="url" required placeholder="https://"></label><label>Contact email<input name="email" type="email" required placeholder="you@example.com"></label><button class="btn btn-fill" type="submit">Submit project</button><p class="fine">Saved with your Claude account ID. Only the ${BRAND} team can read it. You can delete it here at any time.</p></form>
<div data-done hidden><div class="ok-box">${I.check}<div><b>Thanks, your project is saved.</b><p class="muted">We will review it and reply to <span data-echo></span>.</p></div></div><div class="btns"><button class="btn btn-ghost" type="button" data-undo>Delete my submission</button></div></div></div></div></section>
${cta()}`,
  },

  // ---------------- INTEGRATIONS ----------------
  {
    path: 'integrations.html', title: 'Integrations', desc: 'Use the Sporelink Gateway with Claude Code, Codex, OpenCode, the Vercel AI SDK, LangChain and plain HTTP. Tested setups, step by step.',
    body: () => `
${phero({ solo: true, eb: 'Integrations', a: 'One gateway.', b: 'The tools you already use.', lead: `Your ${BRAND} Gateway speaks both the OpenAI and the Anthropic API on port ${PORT}. Give each tool its own key and point it at the gateway.`, btns: `${btn(`Download the gateway ${I.right}`, 'gateway.html#download')}${btn('Gateway API', 'docs/gateway-api.html', 'ghost')}` })}
${sec(`<div class="filters" data-filters="#int-list"><input type="search" class="input" placeholder="Search integrations" aria-label="Search integrations" style="max-width:280px;height:38px">${['all', ...INT_GROUPS.map((g) => g[0])].map((c, i) => `<button class="chipb${i ? '' : ' on'}" data-f="${c === 'all' ? 'all' : slugify(c)}">${c === 'all' ? 'All' : c} <span class="muted">${c === 'all' ? INTEGRATIONS.length : INTEGRATIONS.filter((x) => x.group === c).length}</span></button>`).join('')}</div>
<div id="int-list">${INT_GROUPS.map(([g, d]) => `<div data-group style="margin-top:44px"><h2 class="title sm">${g}</h2><p class="lead" style="margin-top:8px">${d}</p><div class="grid2" style="margin-top:22px">${INTEGRATIONS.filter((x) => x.group === g).map((it) => `<a class="cardx" data-cat="${slugify(g)}" href="${u(`integrations/${it.slug}.html`)}"><span class="row" style="justify-content:space-between">${toolBadge(it.slug, 30)}<span class="meta">${it.min} min</span></span><h3>${it.name}</h3><p>${it.desc}</p><span class="go">Setup guide ${I.right}</span></a>`).join('')}</div></div>`).join('')}</div>
<div class="callout" style="margin-top:44px"><p><b>Don’t see your tool?</b> If it accepts an OpenAI or Anthropic base URL and runs on your computer, it works with the gateway: the <a class="link" href="${u('integrations/curl.html')}">raw HTTP guide</a> has the contract.</p></div>`)}
${cta()}`,
  },
  ...INTEGRATIONS.map(integrationPage),

  // ---------------- GET STARTED ----------------
  {
    path: 'get-started.html', title: 'Get started', banner: false,
    body: () => `<section class="rail" style="min-height:calc(100vh - 69px)"><div class="gs">
  <a class="back" href="${u('index.html')}">${I.right}Back to site</a>
  <div class="art"><img class="wash" src="${u('assets/art/scene-meadow.svg')}" alt="">${mascotImg('bandana', 'left:14%;bottom:4%;width:26%')}${mascotImg('glasses', 'right:16%;bottom:8%;width:22%')}</div>
  ${title('Get started.', 'Pick one, it all works now.', 'h1')}
  <ol class="gs-list">
    <li><a href="${u('launch.html')}#launcher"><span class="ic">${I.spark}</span><span><b>Launch an agent</b><small>Give it a job and a daily limit, and it runs right away ${alt('on Claude', 'with Claude or a free model')}.</small></span>${I.right}</a></li>
    <li><a href="${u('network.html')}#agents"><span class="ic">${I.user}</span><span><b>Run someone’s agent</b><small>Browse what people published and give one a task.</small></span>${I.right}</a></li>
    <li><a href="${u('gateway.html')}#download"><span class="ic">${I.route}</span><span><b>Run your own AI router</b><small>Download the gateway: ${MARKET.models} models, one local endpoint, your OpenRouter key.</small></span>${I.right}</a></li>
    <li><a href="${u('index.html')}#chat"><span class="ic">${I.chat}</span><span><b>Ask anything</b><small>Chat with Claude, live, on the home page.</small></span>${I.right}</a></li>
  </ol>
  <button class="btn btn-ghost btn-lg" type="button" data-waitlist="features gateway network">Get ${BRAND} updates by email</button>
</div></section>`,
  },
];
