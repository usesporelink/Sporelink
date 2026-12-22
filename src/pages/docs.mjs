import { I, u, esc, code, alt } from '../ui.mjs';
import { GH_URL, GH_SITE, GH_GATEWAY } from '../data.mjs';

// Docs content: rewritten in our own words, same structure/meaning as the original docs.
const c = (lines, label = 'Terminal') => code(lines, { label });
const tbl = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const note = (t) => `<div class="callout"><p>${t}</p></div>`;
const L = (href, t) => `<a href="${u(href)}">${t}</a>`;

const GROUPS = [
  ['Getting started', [
    ['index', 'Introduction', 'What Sporelink is and how the pieces fit together.', () => `
<p>Sporelink has two halves. On this site, people build AI agents, run them ${alt('on Claude', 'through their own OpenRouter account')} and publish them to a shared network, where anyone can run them and creators earn Spore Points. On your own computer, the Sporelink Gateway is a free, open-source AI router: one endpoint for every tool you use, routed across the model market through OpenRouter with your own key.</p>
<h2>The pieces</h2>
${tbl(['Piece', 'Where it runs', 'What it does'], [
      ['<strong>Chat</strong>', alt('This site, on Claude', 'This site, through your OpenRouter account'), 'Ask anything, streamed live. Nothing is saved.'],
      ['<strong>Agent launcher</strong>', alt('This site, on Claude', 'This site, through your OpenRouter account'), 'Build an agent with a job and a daily limit, run it, keep it in your account.'],
      ['<strong>Network</strong>', 'This site', alt('Publish agents, run other people’s on your own Claude, see who is online.', 'Publish agents with a wallet sign-in, run other people’s through your own OpenRouter account, see who is online.')],
      ['<strong>Spore Points and Groves</strong>', 'This site', 'A creator score with no cash value, and teams of creators.'],
      ['<strong>Gateway</strong>', 'Your computer (Node.js 18+)', 'A local OpenAI- and Anthropic-compatible endpoint with keys, budgets and routing.'],
      ['<strong>Desktop app</strong>', alt('Your computer, from the Claude desktop app', 'Your computer or phone, installed from the browser'), alt('This site in its own window, plus a control panel for the gateway.', 'This site in its own window, with its own icon.')],
    ])}
<h2>Where to go next</h2>
<ul><li>${L('docs/quickstart.html', 'Quickstart')}: your first request through the gateway.</li><li>${L('docs/agents.html', 'Agents')}: launch, publish and run agents on the site.</li><li>${L('docs/points.html', 'Spore Points')}: how the score is counted.</li><li>${L('docs/gateway-api.html', 'Gateway API')}: endpoints and formats.</li></ul>
<h2>Source code</h2><p>Both halves are open source, on GitHub at <a href="${GH_URL}" target="_blank" rel="noopener">github.com/usesporelink</a>:</p>
${tbl(['Repository', 'What is in it'], [
      [`<a href="${GH_SITE}" target="_blank" rel="noopener"><strong>usesporelink/Sporelink</strong></a>`, 'This website: every page, the chat, the launcher, the network and the data refresh. GitHub Pages serves it from there.'],
      [`<a href="${GH_GATEWAY}" target="_blank" rel="noopener"><strong>usesporelink/gateway</strong></a>`, 'The Sporelink Gateway: the program, its tests, docs and examples. MIT licence.'],
    ])}`],
    ['quickstart', 'Quickstart', 'Install the gateway and make your first request in a few minutes.', () => `
<p>You need Node.js 18 or newer and an OpenRouter account with a little credit. The gateway is free; requests are paid from your OpenRouter credit at the provider’s price.</p>
<h2>1. Download and install</h2><p>Get the zip from the ${L('gateway.html', 'Gateway page')}, unzip it somewhere permanent, then:</p>${c(['$ npm install -g ~/sporelink-gateway', '$ sporelink version'])}
<h2>2. Add your OpenRouter key</h2>${c(['$ sporelink login'])}<p>It asks for the key, checks it with OpenRouter, saves it to <code>~/.sporelink/config.json</code> (readable only by you) and creates a first local key named <code>default</code>.</p>
<h2>3. Start the gateway</h2>${c(['$ sporelink start --detach', '$ sporelink keys'])}
<h2>4. Send a request</h2>${c(['$ export SPORELINK_API_KEY="sl-…"   # from sporelink keys', '$ curl http://127.0.0.1:8377/v1/chat/completions \\', '    -H "Authorization: Bearer $SPORELINK_API_KEY" \\', '    -H "Content-Type: application/json" \\', `    -d '{"model":"deepseek/deepseek-v4.1-flash","messages":[{"role":"user","content":"Hello"}]}'`])}
<h2>5. See what it cost</h2>${c(['$ sporelink usage --days 1'])}
${note(`Next: point your tools at it. The ${L('integrations.html', 'integrations')} pages have tested settings for Claude Code, Codex, OpenCode, the Vercel AI SDK and LangChain.`)}`],
    ['install', 'Install', 'Install the gateway on macOS, Windows or Linux, or run it without installing.', () => `
<h2>With npm</h2>${c(['$ unzip sporelink-gateway.zip -d ~', '$ npm install -g ~/sporelink-gateway'])}<p>npm links the command to the folder rather than copying it, so keep the folder where it is. To update, download the new zip, replace the folder and run the install again.</p>
<h2>Without installing</h2>${c(['$ node ~/sporelink-gateway/sporelink.mjs help'])}<p>Every command works the same way; only the name changes.</p>
<h2>From GitHub</h2><p>The same program, with its tests, lives at <a href="${GH_GATEWAY}" target="_blank" rel="noopener">github.com/usesporelink/gateway</a>. With git:</p>${c(['$ git clone https://github.com/usesporelink/gateway.git ~/sporelink-gateway', '$ npm install -g ~/sporelink-gateway', '$ cd ~/sporelink-gateway && npm test'])}<p>To update, run <code>git pull</code> in that folder. Bugs and ideas go to its <a href="${GH_GATEWAY}/issues" target="_blank" rel="noopener">issues</a>.</p>
<h2>On Windows</h2><p>Use PowerShell: <code>Expand-Archive sporelink-gateway.zip $HOME</code>, then <code>npm install -g $HOME\\sporelink-gateway</code>.</p>
<h2>Where things live</h2>${tbl(['File', 'What it holds'], [['<code>~/.sporelink/config.json</code>', 'Your OpenRouter key, local keys, default route (mode 600)'], ['<code>~/.sporelink/usage.jsonl</code>', 'One line per request: time, key, model, provider, tokens, cost'], ['<code>~/.sporelink/gateway.log</code>', 'Output of a gateway started with --detach'], ['<code>~/.sporelink/gateway.pid</code>', 'The running gateway’s process ID']])}
<p>Set <code>SPORELINK_HOME</code> to keep them somewhere else. Uninstall with <code>npm uninstall -g sporelink-gateway</code> and delete the folder.</p>`],
    ['desktop', 'Desktop app', 'Install the site as an app and control the gateway from it.', () => `
<p>${alt('In the Claude desktop app, open the', 'In Chrome, Edge or Safari, open the')} ${L('desktop.html', 'Desktop page')} and press <strong>Install app</strong>. Sporelink opens in its own window with its own icon, ${alt('on macOS, Windows or Linux.', 'on macOS, Windows, Linux or your phone. In Safari on a Mac the button shows the steps: File, then Add to Dock. On iPhone and iPad: Share, then Add to Home Screen.')}</p>
<h2>The gateway panel</h2><p>${alt('The installed app has a panel that runs the gateway for you. It asks once for full access, then:', 'The app installed from the Claude desktop app has a panel that runs the gateway for you. A browser cannot run programs on your computer, so the app installed from usesporelink.com has no panel: use the gateway commands instead. In the Claude app, the panel asks once for full access, then:')}</p>
<ul><li><strong>Install or update</strong> writes the program to <code>~/.sporelink/bin/sporelink.mjs</code>.</li><li><strong>Save key</strong> runs <code>sporelink login --stdin</code> with the key you typed.</li><li><strong>Start</strong> and <strong>Stop</strong> run <code>start --detach</code> and <code>stop</code>.</li><li><strong>Keys</strong> and <strong>Usage</strong> read <code>keys --json</code> and <code>usage --json</code>.</li></ul>
<p>It needs Node.js 18 or newer on your computer. Without full access, the rest of the app works as on the web.</p>`],
  ]],
  ['Agents and the network', [
    ['agents', 'Agents', 'Launch an agent, run it, edit it and keep it in your account.', () => `
<p>The ${L('launch.html', 'launcher')} builds an agent in four steps: identity (name, job, face), brain (Fast, Balanced or Deep, an answer style and a tone), limits (runs per day, answer length) and launch (a first task).</p>
<h2>Where agents are saved</h2><p>${alt('In your private space in this page’s database, tied to your Claude account, which nobody else can open, the site owner included. If Claude cannot save there, the agent is kept in this browser and the launcher says so.', 'In this browser until you sign in with your wallet, then in your Sporelink account, which other visitors cannot open through the site. The launcher shows where each agent is saved.')}</p>
<p>On usesporelink.com, agents are kept in this browser until you sign in with your wallet (Connect wallet, then Sign in). After that they are saved in your private space in the network’s database, and agents you made in this browser before are moved there.</p>
<h2>Limits</h2><p>An agent refuses runs past its daily limit until midnight UTC. Its last eight runs are kept with the agent.</p>
<h2>What agents can do</h2><p>They answer from Claude’s own knowledge and what you paste into the task. They cannot browse the web, run code or reach your files.</p>`],
    ['publish', 'Publishing', 'Share an agent with the network, update it, unpublish it.', () => `
<p>On the ${L('publish.html', 'publish page')}, set a creator handle, then publish any agent you saved. You can also publish from the launcher, under a running agent.</p>
<h2>What is shared</h2><p>The agent’s name, job, face and settings, your handle and your bio. Never your tasks or its answers.</p>
<h2>Who can publish</h2><p>Publishing writes to the shared network, so inside Claude it needs contributor access to this page; a view-only link can still launch private agents and run published ones. On usesporelink.com it needs a wallet sign-in: your wallet signs a free message (Sign-In with Ethereum), never a transaction. Reading and running agents needs no sign-in.</p>
<h2>Updating</h2><p>Publish again after editing: the network copy is replaced. Unpublish removes it; your own copy stays. Up to twelve agents per creator.</p>`],
    ['network', 'The network', 'Online presence, the agent directory and running other people’s agents.', () => `
<h2>Online now</h2><p>Every open Sporelink page joins a live room. Each visitor gets a random spore name for the visit, and shares only that name and the page they are on. Nothing is stored.</p>
<h2>Running a published agent</h2><p>Press Run, give it a task, and the answer streams from your own Claude (on usesporelink.com, from your own OpenRouter account), visible only to you. If you have contributor access, or on usesporelink.com are signed in with your wallet, a run record is saved: your account ID, the agent and the day. That is what Spore Points are counted from.</p>
<h2>Two networks</h2><p>Inside Claude, the network lives in the Claude page’s own database. On usesporelink.com it lives in a Supabase database, whose rules let anyone read the network and let each signed-in wallet change only its own records. The two hold separate agents and points.</p>
<h2>Moderation</h2><p>The Sporelink team can remove any published agent, Grove or run record.</p>`],
    ['points', 'Spore Points', 'How the score is counted, exactly.', () => `
<p>For each creator: the number of distinct (person, agent, day) combinations in which someone other than the creator ran one of their published agents.</p>
${tbl(['Rule', 'Detail'], [['One point', 'per other person, per agent, per UTC day'], ['Not counted', 'your own runs; runs from view-only links, or on usesporelink.com from people not signed in (they cannot record)'], ['Grove score', 'the sum of its members’ points'], ['Value', 'none: not money, not a token, not transferable']])}
<p>The run records are readable by anyone with the page, and the ${L('points.html', 'leaderboard')} is computed from them in your browser, so anyone can check it.</p>`],
    ['groves', 'Groves', 'Start, join and leave a Grove.', () => `
<p>A Grove has a name, an about line and a founder. Any contributor (on usesporelink.com, anyone signed in with a wallet and a creator handle) can join one Grove at a time; founding a Grove makes you a member. Its score is the sum of its members’ Spore Points. Closing a Grove removes it from the list without touching anyone’s points or agents. ${L('grove.html', 'See the Groves')}.</p>`],
  ]],
  ['Gateway', [
    ['gateway', 'Overview', 'What the gateway does with each request.', () => `
<p>The gateway is one Node.js file with no dependencies. For each request it:</p>
<ol><li>finds the local key in <code>Authorization: Bearer</code> or <code>x-api-key</code> and refuses unknown keys (401);</li><li>checks the key’s daily budget against today’s spend in the usage log (402 when spent);</li><li>checks the model against the key’s allowlist, if it has one (403);</li><li>adds the routing rule: the key’s route or the gateway default, private mode and pinned providers, unless the request already sets <code>provider</code>;</li><li>forwards it to OpenRouter with your OpenRouter key and streams the answer back unchanged;</li><li>reads the model, provider, tokens and cost from the answer and appends them to <code>usage.jsonl</code>.</li></ol>
<p>The config is read again on every request, so keys you add or remove take effect at once.</p>`],
    ['gateway-server', 'Running it', 'Foreground, background, other ports and shared machines.', () => `
${c(['$ sporelink start                      # in this terminal, Ctrl+C to stop', '$ sporelink start --detach             # in the background', '$ sporelink stop', '$ sporelink start --port 9000 --route price --private', '$ sporelink status'])}
<h2>Sharing with a team</h2><p><code>--host 0.0.0.0</code> listens on every network interface. Everyone with a key can then spend the OpenRouter credit of that machine, so use it only on a network you trust, with a budget on every key.</p>
<h2>Environment</h2>${tbl(['Variable', 'Effect'], [['<code>OPENROUTER_API_KEY</code>', 'Use this key instead of the saved one'], ['<code>SPORELINK_HOME</code>', 'Where config, usage and log live'], ['<code>SPORELINK_KEY</code>', 'Which local key <code>sporelink claude</code> and <code>codex</code> use'], ['<code>SPORELINK_UPSTREAM</code>', 'Another OpenRouter-compatible base URL']])}`],
    ['gateway-keys', 'Keys and budgets', 'One local key per agent or tool, each with its own rules.', () => `
${c(['$ sporelink keys add researcher --budget 3', '$ sporelink keys add support-bot --budget 1 --private', '$ sporelink keys add reviewer --models anthropic/claude-sonnet-5.5,z-ai/glm-5.3', '$ sporelink keys add pinned --providers deepinfra,together', '$ sporelink keys', '$ sporelink keys rm researcher'])}
${tbl(['Option', 'Effect'], [['<code>--budget N</code>', 'Dollars per UTC day. 0 or none: no cap'], ['<code>--route R</code>', 'price, speed, latency or balanced for this key'], ['<code>--private</code>', 'Only providers that do not collect data and keep zero retention'], ['<code>--models a,b</code>', 'Only these OpenRouter model IDs (403 otherwise); /v1/models lists only them'], ['<code>--providers x,y</code>', 'Only these providers, by OpenRouter provider slug']])}
<p>Spend is read from the usage log, which records the cost OpenRouter reports for each request.</p>`],
    ['routing', 'Routing', 'How a route turns into OpenRouter provider preferences.', () => `
${tbl(['Route', 'Sent to OpenRouter'], [['<code>balanced</code>', 'nothing: OpenRouter’s default, which weighs price, uptime and latency'], ['<code>price</code>', '<code>provider.sort: "price"</code>'], ['<code>speed</code>', '<code>provider.sort: "throughput"</code>'], ['<code>latency</code>', '<code>provider.sort: "latency"</code>'], ['<code>--private</code>', '<code>provider.data_collection: "deny"</code>, <code>provider.zdr: true</code>'], ['<code>--providers</code>', '<code>provider.only: [...]</code>']])}
<p>A request that already carries its own <code>provider</code> object is sent as it is.</p>`],
    ['gateway-models', 'Models', 'Model names, live prices and the models endpoint.', () => `
<p>Use OpenRouter model IDs: <code>anthropic/claude-sonnet-5.5</code>, <code>deepseek/deepseek-v4.1-flash</code>, <code>z-ai/glm-5.3</code>. Search them with live prices:</p>
${c(['$ sporelink models deepseek', '$ sporelink models --sort new --limit 10', '$ sporelink models --all     # include :free and other variants'])}
<p><code>GET /v1/models</code> on the gateway returns OpenRouter’s list, filtered to a key’s allowlist when it has one. The ${L('prices.html', 'prices page')} shows the cheapest provider for every model.</p>`],
    ['gateway-api', 'Gateway API', 'Endpoints, authentication, errors.', () => `
${tbl(['Method and path', 'Format'], [['<code>POST /v1/chat/completions</code>', 'OpenAI chat completions, streaming or not'], ['<code>POST /v1/responses</code>', 'OpenAI Responses (used by Codex)'], ['<code>POST /v1/completions</code>', 'OpenAI legacy completions'], ['<code>POST /v1/embeddings</code>', 'OpenAI embeddings'], ['<code>POST /v1/messages</code>', 'Anthropic Messages, streaming or not'], ['<code>GET /v1/models</code>', 'The model list'], ['<code>GET /health</code>', 'No key needed: version, route, number of keys']])}
<h2>Authentication</h2><p>A local <code>sl-…</code> key in <code>Authorization: Bearer</code> or <code>x-api-key</code>. Base URLs: <code>http://127.0.0.1:8377/v1</code> for OpenAI clients, <code>http://127.0.0.1:8377</code> for Anthropic clients.</p>
<h2>Errors</h2>${tbl(['Status', 'Meaning'], [['401', 'Missing or unknown local key'], ['402', 'The key’s daily budget is spent'], ['403', 'Model not in the key’s allowlist'], ['404', 'Path not served'], ['other', 'Passed through from OpenRouter unchanged']])}
<p>Errors come in OpenAI shape on OpenAI paths and Anthropic shape on <code>/v1/messages</code>.</p>`],
    ['security', 'Security', 'What to keep in mind when running the gateway.', () => `
<ul><li>The gateway listens on 127.0.0.1 by default: only programs on your computer can reach it.</li><li>Anyone holding a local key can spend your OpenRouter credit up to that key’s budget. Give every key a budget.</li><li><code>config.json</code> is written with mode 600. Do not commit it or share it.</li><li>Set a credit limit on the OpenRouter key itself as a second safety net.</li><li>The program makes no network calls except to OpenRouter (and to the Base RPC for <code>chain</code> and <code>usdc</code>).</li></ul>`],
  ]],
  ['Help', [
    ['faq', 'FAQ', 'Short answers to common questions.', () => `
<h2>Does any of this cost money?</h2><p>The site and the gateway are free. Gateway requests are paid from your OpenRouter credit. Inside Claude, the chat and agents run on your own Claude. On usesporelink.com they run through your own OpenRouter account: free models cost nothing, and Claude models are paid from your OpenRouter credit, never to Sporelink.</p>
<h2>Do I need a wallet?</h2><p>No, it is optional. On usesporelink.com, <b>Connect wallet</b> in the header signs you in with an Ethereum wallet (MetaMask, Coinbase Wallet, Rainbow, OKX, Zerion or any WalletConnect wallet) through Privy. Your wallet signs a free message; it never sends a transaction. Once connected, the menu shows your SPORE, USDC and ETH balances on Base, read live from the public RPC, and a link to the address on Basescan. <b>Disconnect</b> signs you out. Nothing asks for a card or a payment.</p>
<h2>Are Spore Points a token?</h2><p>No. They are a score with no cash value, separate from SPORE, the Sporelink token on Base (contract <code>0x3e39Be8AAFf44444ED9866e68ae9012cbd4dCCCC</code>).</p>
<h2>How do SPORE tips work?</h2><p>A creator turns on <b>SPORE tips</b> in their studio on the <a href="../publish.html#studio">publish page</a>: their wallet signs a free message, and that wallet shows on their profile. A <b>Tip</b> button then appears on their agents. A tip is a SPORE transfer on Base from your wallet straight to theirs, which you approve in your wallet; your wallet pays the network fee in ETH. Sporelink never holds tips and takes nothing, and a tip cannot be undone.</p>
<h2>What is the $SPORE holder badge?</h2><p>A badge next to a creator’s handle while the wallet on their profile holds SPORE. Your browser checks the wallet’s signature and reads its SPORE balance live from Base, so nobody can claim a wallet that is not theirs.</p>
<h2>Why can I not publish?</h2><p>${alt('Publishing needs contributor access to this page. Ask the person who shared it with you.', 'Publishing needs a wallet sign-in. Press Connect wallet, sign the free message (never a transaction), choose a creator handle, then publish.')}</p>
<h2>Why Base?</h2><p>Sporelink is built on Base: the site tracks Base and USDC live, and the gateway reads it with <code>sporelink chain</code> and <code>sporelink usdc</code>.</p>`],
  ]],
];

const FLAT = GROUPS.flatMap(([g, items]) => items.map((it) => ({ g, slug: it[0], t: it[1], d: it[2], body: it[3] })));

function shell(cur) {
  const i = FLAT.findIndex((x) => x.slug === cur.slug);
  const prev = FLAT[i - 1], next = FLAT[i + 1];
  return `<div class="docs">
<aside class="dside" aria-label="Docs navigation"><label class="dsearch">${I.search}<input type="search" placeholder="Search docs" aria-label="Search docs"><kbd style="font:11px var(--f-mono);color:var(--muted)">⌘K</kbd></label>
${GROUPS.map(([g, items]) => `<div class="dgroup${items.some((x) => x[0] === cur.slug) || g === 'Getting started' ? ' open' : ''}"><button type="button">${g}${I.chevr}</button><ul>${items.map((x) => `<li data-k="${esc(x[2].toLowerCase())}"><a href="${u(`docs/${x[0]}.html`)}"${x[0] === cur.slug ? ' class="on" aria-current="page"' : ''}>${x[1]}</a></li>`).join('')}</ul></div>`).join('')}
</aside>
<div class="dmain"><button class="dmenu-btn" type="button">${I.menu} Menu</button>
<p class="crumbs"><a href="${u('docs/index.html')}">Docs</a> / <span>${cur.g}</span></p>
<div class="prose"><h1>${cur.t}</h1><p class="lead" style="margin:0 0 18px">${cur.d}</p>${cur.body()}</div>
<div class="dnext">${prev ? `<a href="${u(`docs/${prev.slug}.html`)}"><small>Previous</small><b>${prev.t}</b></a>` : '<span></span>'}${next ? `<a href="${u(`docs/${next.slug}.html`)}"><small>Next</small><b>${next.t}</b></a>` : '<span></span>'}</div>

</div><nav class="dtoc" aria-label="On this page"></nav></div>`;
}

export default FLAT.map((d) => ({ path: `docs/${d.slug}.html`, title: `${d.t} · Docs`, desc: d.d, body: () => shell(d) }));
