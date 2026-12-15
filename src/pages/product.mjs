// Product pages: the Sporelink Gateway (a real program you download), the desktop app, coding and agents.
import { INTEGRATIONS, BRAND, PORT, GH_GATEWAY } from '../data.mjs';
import { MARKET, PROVIDERS } from '../real.mjs';
import { I, u, btn, faq, cta, phero, sec, head, cardx, priceStrip, checks, terminal, code, mascotImg, toolBadge, esc, alt } from '../ui.mjs';
import { readFileSync } from 'node:fs';

const CLI = readFileSync(new URL('../../cli/sporelink.mjs', import.meta.url), 'utf8');
const VERSION = JSON.parse(readFileSync(new URL('../../cli/package.json', import.meta.url), 'utf8')).version;
const LINES = CLI.split('\n').length;
const KB = Math.round(Buffer.byteLength(CLI) / 1024);

const dlBtns = (ghost = true) => `<button class="btn btn-fill" type="button" data-dl-cli>Download the gateway ${I.dl}</button>${ghost ? `<a class="btn btn-ghost" href="${GH_GATEWAY}" target="_blank" rel="noopener">${I.gh} Source on GitHub</a>` : ''}`;
const dlNote = `<p class="fine" data-dl-note>Version ${VERSION} · one file, ${LINES} lines, ${KB} KB · MIT licence · needs Node.js 18 or newer. The download is a zip with the program, package.json, README and LICENSE. The source, tests and issues are on <a href="${GH_GATEWAY}" target="_blank" rel="noopener">GitHub</a>.</p>`;

const toolCards = (slugs) => `<div class="grid3" style="margin-top:40px">${slugs.map((s) => { const it = INTEGRATIONS.find((x) => x.slug === s); return cardx({ t: it.name, p: it.desc, href: `integrations/${s}.html`, go: 'Setup guide', ic: toolBadge(s, 26) }); }).join('')}</div>`;

const COMMANDS = [
  ['login', 'Save your OpenRouter key (checked against OpenRouter first). --stdin reads it from a pipe.'],
  ['start', `Run the gateway on http://127.0.0.1:${PORT}. --route price|speed|latency|balanced, --private, --port, --host.`],
  ['start --detach / stop', 'Run it in the background, logging to ~/.sporelink/gateway.log, and stop it again.'],
  ['status', 'Is it running, is your OpenRouter key accepted, how much credit it has used.'],
  ['keys add <name>', 'A local key for one agent or tool: --budget (dollars a day), --route, --private, --models, --providers.'],
  ['keys / keys rm <name>', 'List keys with what each spent today, or delete one. A running gateway picks changes up at once.'],
  ['models [search]', 'Search the live market: --sort price|context|new, --limit, --all for variants.'],
  ['usage', 'Requests, tokens and cost per key, per model and per provider, from your local log. --days.'],
  ['claude / codex', 'Start Claude Code or the Codex CLI already pointed at the gateway, starting it if needed.'],
  ['chain / usdg <address>', 'Live Robinhood Chain block, block time, gas and transaction rate; the USDG balance of an address.'],
];

const termHero = terminal([
  '$ sporelink login',
  'saved key to ~/.sporelink/config.json (readable only by you)',
  '$ sporelink keys add my-agent --budget 2 --route price',
  'created my-agent: sl-7f3c…',
  '$ sporelink start --detach',
  `started Sporelink Gateway in the background on http://127.0.0.1:${PORT}`,
  '$ sporelink claude',
], `Sporelink Gateway v${VERSION}`);

export default [
  // ---------------- GATEWAY ----------------
  {
    path: 'gateway.html', title: 'Sporelink Gateway',
    desc: `Sporelink Gateway: a free, open-source AI router on your own computer. One OpenAI- and Anthropic-compatible endpoint for ${MARKET.models} models, routed through OpenRouter with your own key.`,
    body: () => `
${phero({ eb: 'Sporelink Gateway', a: 'Be your own', b: 'AI router.', lead: `One endpoint on your computer for every AI tool you use. It routes across ${MARKET.models} models and ${MARKET.providers} providers with your own OpenRouter key, gives each agent its own key and daily budget, and logs every request on your disk.`, btns: dlBtns(), note: `Version ${VERSION} · free and open source (MIT) · macOS, Windows, Linux`, art: 'panel-flowers.svg', side: termHero })}

<section class="rail sec" id="download">
  ${head('Get started', 'Running in', 'three commands.', 'You need Node.js 18 or newer and an OpenRouter account with some credit. The gateway costs nothing; requests are paid from your OpenRouter credit at the provider’s price.')}
  <div class="gsteps">
    <div class="gstep"><span class="n">01</span><h3>Download and install</h3><p>Unzip, move the folder somewhere permanent (npm links to it), and install the <code>sporelink</code> command.</p><div class="btns" style="margin:0 0 14px">${dlBtns(false)}</div>${code(['$ unzip sporelink-gateway.zip -d ~', '$ npm install -g ~/sporelink-gateway', '# no npm? run it directly instead:', '$ node ~/sporelink-gateway/sporelink.mjs help'])}</div>
    <div class="gstep"><span class="n">02</span><h3>Add your OpenRouter key</h3><p>Create a key at <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener">openrouter.ai/settings/keys ${I.ne}</a>. The gateway checks it with OpenRouter and keeps it on your disk only.</p>${code(['$ sporelink login'])}</div>
    <div class="gstep"><span class="n">03</span><h3>Start it</h3><p>In the foreground, or in the background with <code>--detach</code>. Then point any tool at it.</p>${code(['$ sporelink start', `# OpenAI base URL:    http://127.0.0.1:${PORT}/v1`, `# Anthropic base URL: http://127.0.0.1:${PORT}`])}</div>
  </div>
  ${dlNote}
</section>

${sec(`${head('What it does', 'Your rules,', 'on every request.')}
<div class="grid3" style="margin-top:40px">
${cardx({ ic: 'lock', t: 'A key per agent', p: 'Give every agent, app or teammate its own local key. Revoke one without touching the others.' })}
${cardx({ ic: 'coin', t: 'Daily budgets', p: 'Cap what a key may spend per day, in dollars. Once it is reached, its requests are refused until midnight UTC.' })}
${cardx({ ic: 'route', t: 'Routing rules', p: 'Cheapest provider, highest throughput, lowest latency or OpenRouter’s balanced default, per key or for the whole gateway.' })}
${cardx({ ic: 'shield', t: 'Private mode', p: '--private sends a key’s requests only to providers that do not collect data and keep zero retention.' })}
${cardx({ ic: 'grid', t: 'Model and provider allowlists', p: 'Limit a key to the models you approve, or pin it to the providers you trust.' })}
${cardx({ ic: 'chart', t: 'Usage on your disk', p: 'Model, provider, tokens, cost and time of every request in ~/.sporelink/usage.jsonl. Summed with sporelink usage.' })}
${cardx({ ic: 'plug', t: 'Both API formats', p: 'OpenAI chat completions, responses, completions and embeddings, plus Anthropic messages. Streaming passes straight through.' })}
${cardx({ ic: 'laptop', t: 'One-command launchers', p: 'sporelink claude and sporelink codex start your coding agent already pointed at the gateway.' })}
${cardx({ ic: 'server', t: 'Robinhood Chain built in', p: 'sporelink chain reads the live block, gas and transaction rate; sporelink usdg checks a USDG balance.' })}
</div>`)}

${sec(`${head('Commands', 'Everything it can do,', 'one table.')}
<div class="scroll" style="margin-top:30px"><table class="table ctab"><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>${COMMANDS.map(([c, d]) => `<tr><td><code>sporelink ${esc(c)}</code></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>
<p class="srcnote">Every command also works as <code>node sporelink.mjs …</code> without installing. status, keys and usage take --json.</p>`)}

${sec(`${head('Works with', 'The tools', 'you already use.')}${toolCards(['claude-code', 'codex', 'opencode', 'vercel-ai-sdk', 'langchain-python', 'curl'])}`)}

${sec(`${head('On top of OpenRouter', 'Same market.', 'Your controls.', `The gateway does not replace OpenRouter: it runs on top of it, so you get every model and provider it lists. What it adds lives on your machine.`)}
<div class="grid2" style="margin-top:36px">
<div class="cardx"><span class="ic">${toolBadge('openrouter', 26)}</span><h3>From OpenRouter</h3>${checks([`${MARKET.models} models from ${MARKET.labs} labs, served by ${MARKET.providers} providers`, 'Provider routing by price, throughput and latency', 'Zero-data-retention and no-training provider filters', 'One account and one bill, in your OpenRouter dashboard'])}</div>
<div class="cardx"><span class="ic">${I.laptop}</span><h3>Added by the gateway</h3>${checks(['Many local keys from one OpenRouter key, created and revoked instantly', 'A daily dollar budget and a model allowlist per local key', 'A routing rule and private mode per key, applied to every request', 'A usage log on your own disk, and launchers for Claude Code and Codex'])}</div>
</div>`)}

${priceBlockReal()}

${faq([
  ['Is it really free?', 'Yes. The program is MIT licensed and costs nothing. Your requests are paid from your own OpenRouter credit, at the price the provider charges; Sporelink adds nothing and never sees your bill.'],
  ['Does Sporelink see my prompts or my key?', 'No. The gateway talks to OpenRouter only. There is no Sporelink server involved, no telemetry and no update check. Read the source: it is one file, on GitHub at github.com/usesporelink/gateway.'],
  ['Can my team share one gateway?', `Yes: start it with --host 0.0.0.0 on a machine they can reach and give each person a key with a budget. Every request is billed to the OpenRouter key on that machine, so only do this on a network you trust.`],
  ['Which model names do I use?', 'OpenRouter model IDs, like anthropic/claude-sonnet-5.5 or deepseek/deepseek-v4.1-flash. sporelink models lists them with live prices, and so does the prices page.'],
  ['What happens when a budget runs out?', 'Requests with that key get HTTP 402 with a clear message until midnight UTC. Other keys keep working.'],
  ['Where are my settings?', '~/.sporelink: config.json (your keys, readable only by you), usage.jsonl and, when detached, gateway.log. Set SPORELINK_HOME to move it.'],
])}
${cta()}`,
  },

  // ---------------- DESKTOP ----------------
  {
    path: 'desktop.html', title: 'Desktop app',
    desc: 'Install Sporelink as an app, from your browser or the Claude desktop app: its own window and icon, the chat, your agents and the live network.',
    body: () => `
${phero({ eb: 'Desktop app', a: 'Sporelink,', b: 'as an app.', lead: alt('Install this site as an app from the Claude desktop app, on macOS, Windows or Linux. It opens in its own window with its own icon, and it adds a control panel that runs the Sporelink Gateway on your computer.', 'Install this site as an app from your browser: Chrome or Edge on macOS, Windows or Linux, Safari on a Mac, or your phone’s home screen. It opens in its own window with its own icon.'), btns: `<button class="btn btn-fill" type="button" data-install-app>Install app</button>${btn('What it includes', '#inside', 'ghost')}`, note: `<span data-install-note>${alt('Installing works inside the Claude desktop app. In a browser, open this page there to install it.', 'Installing works in Chrome, Edge and Safari, and on phones.')}</span>`, art: 'scene-night.svg', side: mascotImg('headset', 'left:30%;bottom:6%;width:22%') })}

<section class="rail sec" id="panel">
  ${head('Gateway control', 'Run the gateway', 'from the app.', alt('In the installed app, this panel sets up the Sporelink Gateway on your computer and starts, stops and configures it for you. It needs Node.js 18 or newer and asks you once for full access, because it writes the program to ~/.sporelink and runs it.', 'In the app installed from the Claude desktop app, this panel sets up the Sporelink Gateway on your computer and starts, stops and configures it for you. A browser cannot run programs on your computer, so on usesporelink.com you run the gateway with a few commands instead.'))}
  <div class="gwp" data-gw-panel>
    <div class="gwp-off" data-gw-off><p>${alt('This panel works in the installed app.', 'This panel works only in the app installed from the Claude desktop app.')} In a browser, use the commands on the <a href="${u('gateway.html')}#download">gateway page</a> instead.</p></div>
    <div class="gwp-on" data-gw-on hidden>
      <div class="gwp-row"><div><h4>Status</h4><p data-gw-status class="muted">Not checked yet.</p></div><div class="btns"><button class="btn btn-ghost" type="button" data-gw="check">Check</button><button class="btn btn-ghost" type="button" data-gw="install">Install or update the program</button></div></div>
      <div class="gwp-row"><div><h4>OpenRouter key</h4><p class="muted">Sent to <code>sporelink login --stdin</code>; saved only in ~/.sporelink/config.json.</p></div><form class="gwp-key" data-gw-login><label class="sr" for="gw-key">OpenRouter key</label><input class="input" id="gw-key" type="password" autocomplete="off" placeholder="sk-or-…" required><button class="btn btn-ghost" type="submit">Save key</button></form></div>
      <div class="gwp-row"><div><h4>Gateway</h4><p class="muted" data-gw-url>http://127.0.0.1:${PORT}</p></div><div class="btns"><button class="btn btn-fill" type="button" data-gw="start">Start</button><button class="btn btn-ghost" type="button" data-gw="stop">Stop</button></div></div>
      <div class="gwp-row"><div><h4>Keys</h4><ul class="gwp-keys" data-gw-keys><li class="muted">Check the status to see your keys.</li></ul></div><form class="gwp-add" data-gw-add><label class="sr" for="gw-kn">Key name</label><input class="input" id="gw-kn" name="name" pattern="[A-Za-z0-9_.\\-]{1,40}" placeholder="my-agent" required><label class="sr" for="gw-kb">Daily budget in dollars</label><input class="input" id="gw-kb" name="budget" type="number" min="0" step="0.5" placeholder="Budget $/day"><button class="btn btn-ghost" type="submit">Add key</button></form></div>
      <div class="gwp-row"><div><h4>Usage, last 7 days</h4><p data-gw-usage class="muted">No requests yet.</p></div></div>
      <pre class="gwp-log" data-gw-log aria-live="polite"></pre>
    </div>
  </div>
</section>

${sec(`${head('Inside the app', 'Everything here,', 'one click away.')}
<div class="grid3" id="inside" style="margin-top:40px">
${cardx({ ic: 'chat', t: 'Chat', p: alt('Ask Claude anything, streamed live. Nothing is saved.', 'Ask anything through your own OpenRouter account, streamed live. Nothing is saved.'), href: 'index.html#chat', go: 'Open' })}
${cardx({ ic: 'spark', t: 'Your agents', p: alt('Launch, run and publish agents, saved privately to your account.', 'Launch, run and publish agents, saved in your browser or privately to your account.'), href: 'launch.html#launcher', go: 'Open' })}
${cardx({ ic: 'user', t: 'The live network', p: 'Who is online, every published agent and the Spore Points leaderboard.', href: 'network.html', go: 'Open' })}
${cardx({ ic: 'route', t: 'Gateway control', p: alt('Install, start, stop and configure the Sporelink Gateway without a terminal.', 'In the app installed from Claude: install, start and stop the Sporelink Gateway without a terminal.'), href: '#panel', go: 'Open' })}
${cardx({ ic: 'chart', t: 'Live prices', p: `Every model in the market at the cheapest provider’s price: ${MARKET.models} of them.`, href: 'prices.html', go: 'Open' })}
${cardx({ ic: 'server', t: 'Robinhood Chain', p: 'Blocks, gas, transactions and USDG, from the chain itself.', href: 'stats.html#chain', go: 'Open' })}
</div>`)}

${faq([
  ['How do I install it?', alt('Open this page in the Claude desktop app and press Install app (or choose Install as app from the artifact menu). Claude asks you to confirm, then the app appears with your other apps.', 'In Chrome or Edge, press Install app on this page, or the install icon in the address bar. In Safari on a Mac, choose File, then Add to Dock. On iPhone and iPad, tap Share, then Add to Home Screen; on Android, open the browser menu and choose Install app. Firefox cannot install sites as apps.')],
  ['What does “full access” allow?', `${alt('', 'Only the app installed from the Claude desktop app asks for it; the app installed from your browser never does. ')}Reading and writing files and running programs on your computer. The app uses it for the gateway panel only: it writes the program to ~/.sporelink/bin, runs node with it, and reads its log. Each button says what it runs. Without full access, everything else in the app still works.`],
  ['Does the gateway keep running if I close the app?', 'Yes, when started from the panel it runs in the background (sporelink start --detach) until you press Stop or restart your computer.'],
  ['How do I remove it?', `${alt('Delete the app like any other app.', 'Uninstall it from the app’s own menu in Chrome or Edge, or remove it from your Dock or home screen.')} To remove the gateway too, stop it and delete the ~/.sporelink folder.`],
])}
${cta()}`,
  },

  // ---------------- FOR AGENTS ----------------
  {
    path: 'agents.html', title: 'For agents',
    desc: 'Two ways to run AI agents with Sporelink: build and publish them on the site, or give your own agents a gateway key with a budget and a model allowlist.',
    body: () => `
${phero({ eb: 'For agents', a: 'Agents,', b: 'two ways.', lead: `Build an agent on the site in a minute and run it ${alt('on Claude', 'with Claude or a free model')}, or run your own agents in code through the gateway, each with its own key, budget and rules.`, btns: `${btn(`Launch an agent ${I.right}`, 'launch.html#launcher')}${btn('Gateway for agents', '#code', 'ghost')}`, art: 'scene-pond.svg', side: mascotImg('glasses', 'left:20%;bottom:6%;width:18%') + mascotImg('shades', 'right:18%;bottom:8%;width:16%') })}
${sec(`${head('On the site', 'Build, run,', 'publish.')}
<div class="grid3" style="margin-top:40px">
${cardx({ ic: 'spark', t: 'Launch', p: alt('Name, job, face, brain and a hard daily limit. It runs on Claude straight away and is saved to your account.', 'Name, job, face, brain and a hard daily limit. It runs straight away through your OpenRouter account and is saved in your browser or your account.'), href: 'launch.html#launcher', go: 'Launcher' })}
${cardx({ ic: 'user', t: 'Publish', p: alt('Share it with the network. Anyone can run it on their own Claude, and you earn Spore Points.', 'Sign in with your wallet and share it with the network. Anyone can run it through their own OpenRouter account, and you earn Spore Points.'), href: 'publish.html', go: 'Publish' })}
${cardx({ ic: 'grid', t: 'Run others’ agents', p: 'Browse what people have published and give any of them a task.', href: 'network.html#agents', go: 'Browse' })}
</div>`)}
<section class="rail sec" id="code">
  ${head('In your code', 'One key', 'per agent.', 'Run the gateway, give each agent a key with a budget and the models it may use, and point its framework at the gateway. A runaway loop stops at the budget, not at your card limit.')}
  <div class="grid2" style="margin-top:36px">
    <div>${code(['$ sporelink keys add researcher --budget 3 --route price', '$ sporelink keys add support-bot --budget 1 --private --models openai/gpt-6.2-sol', '$ sporelink start --detach', '$ sporelink usage --days 1'], { label: 'Terminal' })}</div>
    <div>${code(INTEGRATIONS.find((x) => x.slug === 'langchain-python').cfg.body.split('\n'), { label: 'chain.py' })}</div>
  </div>
  ${toolCards(['langchain-python', 'vercel-ai-sdk', 'curl'])}
</section>
${faq([
  ['Which should I use?', 'The launcher, if you want an agent in a minute with no code and no bill. The gateway, if your agent lives in your own code and needs a specific model or a fixed budget.'],
  ['Can a site agent use the gateway?', 'No. Agents on the site run on Claude through the page. The gateway is for programs on your own computer or server.'],
  ['Can agents browse or use tools?', 'Site agents cannot: they work from Claude’s knowledge and what you paste in. Agents in your code can use whatever tools your framework gives them; the gateway passes tool calls through.'],
])}
${cta()}`,
  },

  // ---------------- FOR CODING ----------------
  {
    path: 'coding.html', title: 'For coding',
    desc: 'Use Claude Code, Codex or OpenCode with any model on the market through your own Sporelink Gateway: a key and a budget per tool, routed by price or speed.',
    body: () => `
${phero({ eb: 'For coding', a: 'Your coding agent,', b: 'any model.', lead: 'Keep Claude Code, Codex or OpenCode. Run them through your own gateway to choose any model on the market, set a daily budget per tool and see what every session cost.', btns: `${dlBtns(false)}${btn('Setup guides', '#tools', 'ghost')}`, art: 'scene-meadow.svg', side: terminal(['$ sporelink claude --model z-ai/glm-5.3', '# Claude Code, pointed at your gateway', '$ sporelink codex -m openai/gpt-6.2-sol', '# Codex, through the Responses API', '$ sporelink usage --days 1'], 'Coding through the gateway') })}
<section class="rail sec" id="tools">${head('Setup guides', 'Tested setups,', 'step by step.')}${toolCards(['claude-code', 'codex', 'opencode'])}</section>
${sec(`${head('Budgets per tool', 'Know what', 'each session costs.', 'Give each tool its own key. The gateway logs model, provider, tokens and cost of each request, and refuses requests once a key’s daily budget is spent.')}
<div class="grid2" style="margin-top:36px"><div>${code(['$ sporelink keys add claude-code --budget 10', '$ SPORELINK_KEY=claude-code sporelink claude', '$ sporelink keys', 'claude-code   sl-4be1…  route balanced (default)  budget $10.00/day, spent $1.27'], { label: 'Terminal' })}</div>
<div>${checks(['SPORELINK_KEY picks which local key a launcher uses', 'Budgets reset at midnight UTC', 'Route a tool by price with --route price, or by speed with --route speed', 'Pin a tool to models you trust with --models'])}</div></div>`)}
${priceBlockReal('Models people code with,', 'at live prices.')}
${faq([
  ['Does Claude Code work with non-Anthropic models?', 'Claude Code speaks the Anthropic Messages format; the gateway forwards it to OpenRouter, which serves many models in that format. Tool use quality varies by model, so try a model on a small task first.'],
  ['Do I still need a Claude or ChatGPT plan?', 'Not for requests through the gateway: they are paid from your OpenRouter credit. Your plan keeps working as before when you run the tools without the gateway.'],
  ['Cursor?', 'Cursor sends requests from its own servers, so it cannot reach a gateway on your localhost. Use Claude Code, Codex or OpenCode for a local setup.'],
])}
${cta()}`,
  },
];

function priceBlockReal(a = 'Real prices,', b = 'right now.') {
  return sec(`${head('', a, b, `The cheapest provider’s price per 1M tokens for a few popular models, from OpenRouter’s public list. ${PROVIDERS.length} providers compete for these requests.`)}<div class="row" style="margin-top:18px">${btn(`All ${MARKET.models} models`, 'prices.html', 'ghost')}</div>${priceStrip()}`);
}
