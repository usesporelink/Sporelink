import { mascot, markSVG } from '../art.mjs';
import { launcher } from './launch.mjs';
import { HOME_FAQ } from '../data.mjs';
import { I, u, btn, title, eyebrow, modelsSection, statsBand, labRow, badge, provBadge, faq, cta, esc, alt, caPill } from '../ui.mjs';
import { MODELS, PROVIDERS, CH, MARKET, usd, ctxFmt, big } from '../real.mjs';
import { BRAND } from '../data.mjs';

const cursorSVG = `<svg class="mcursor" viewBox="0 0 12 16"><path d="M1 1v12l3-3 2.4 5 2-1-2.3-4.8H10z" fill="#111" stroke="#fff" stroke-width="1"/></svg>`;
const side = (on) => `<div class="side"><div class="lg">${markSVG()}SPORELINK <span style="font:500 8px var(--f-ui);color:#587370;margin-left:auto">Live ▾</span></div>
  <b>Market</b><span class="${on === 'models' ? 'on' : ''}">Models</span><span class="${on === 'providers' ? 'on' : ''}">Providers</span>
  <b>Robinhood Chain</b><span class="${on === 'chain' ? 'on' : ''}">Blocks</span><span class="${on === 'usdg' ? 'on' : ''}">USDG</span></div>`;

function gatewayMock() {
  const top = MODELS.filter((m) => m.prov).slice(0, 5);
  const provs = PROVIDERS.slice(0, 5), pmax = provs[0][1];
  const blocks = CH.recent.slice(-24), bmax = Math.max(...blocks.map((b) => b.tx - 1), 1);
  const H = CH.usdg.hour, umax = Math.max(...H.buckets.map((b) => b.n));
  return `<div class="win" data-mock="gateway" data-rv>
  <div class="win-h"><i></i><i></i><i></i><span>SporeStats · real data, ${esc(MARKET.when)}</span></div>
  <div class="win-b">
    <div class="scr" data-s="models">${side('models')}<div class="mn"><h5>Models</h5><p class="s">The models with the most providers, at the cheapest provider’s price per 1M tokens.</p>
      <table class="tb"><thead><tr><th>Model</th><th>Providers</th><th>Input</th><th>Output</th></tr></thead><tbody>
      ${top.map((m) => `<tr><td><span class="tbm">${badge(m.orgName, 18)}<span>${esc(m.name)}<small>${esc(m.orgName)} · ${ctxFmt(m.ctx)} ctx</small></span></span></td><td>${m.prov}</td><td>${usd(m.bin)}</td><td>${usd(m.bout)}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="scr" data-s="providers">${side('providers')}<div class="mn"><h5>Providers</h5><p class="s">Inference providers ranked by how many models they serve today.</p>
      <table class="tb"><thead><tr><th>Provider</th><th>Share of models</th><th>Models</th></tr></thead><tbody>
      ${provs.map(([n, c]) => `<tr><td><span class="tbm">${provBadge(n, 16)}<span>${esc(n)}</span></span></td><td><div class="bar"><i data-w="${Math.round((c / pmax) * 100)}%"></i></div></td><td>${c}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="scr" data-s="chain">${side('chain')}<div class="mn"><h5>Robinhood Chain</h5><p class="s">The chain Sporelink is built around. Block ${CH.block.toLocaleString('en-US')}.</p>
      <div class="tiles4"><div><small>Block time</small><b>${CH.blockSec.toFixed(2)} s</b></div><div><small>Gas price</small><b>${+CH.gwei.toFixed(3)} gwei</b></div><div><small>Tx / second</small><b>${CH.tps}</b></div><div><small>Chain ID</small><b>${CH.id}</b></div></div>
      <div class="chartm">${blocks.map((b) => `<i style="--h:${Math.max(3, Math.round(((b.tx - 1) / bmax) * 100))}%"></i>`).join('')}</div>
      <p class="s" style="margin-top:6px">User transactions in each of the last 24 blocks</p></div></div>
    <div class="scr" data-s="usdg">${side('usdg')}<div class="mn"><h5>USDG</h5><p class="s">The Paxos dollar stablecoin on Robinhood Chain.</p>
      <div class="tiles4"><div><small>Supply</small><b>$${big(CH.usdg.totalSupply)}</b></div><div><small>Transfers, 1h</small><b>${big(H.transfers)}</b></div><div><small>Volume, 1h</small><b>$${big(H.volume)}</b></div><div><small>Senders, 1h</small><b>${big(H.senders)}</b></div></div>
      <div class="chartm">${H.buckets.map((b) => `<i style="--h:${Math.max(3, Math.round((b.n / umax) * 100))}%"></i>`).join('')}</div>
      <p class="s" style="margin-top:6px">USDG transfers per 5 minutes, last hour</p></div></div>
  </div>
  <div class="win-tabs" role="tablist">${['Models', 'Providers', 'Robinhood Chain', 'USDG'].map((t, i) => `<button role="tab" aria-selected="${!i}">${t}</button>`).join('')}</div>
</div>`;
}

function desktopMock() {
  return `<div class="win" data-chat data-rv>
  <div class="win-h"><i></i><i></i><i></i><span>Sporelink chat · live</span></div>
  <div class="win-b chat-b"><div class="dapp"><div class="rail-i"><i></i><i class="r"></i><i></i><i></i></div>
    <div class="dcenter"><div class="dsky"><img src="${u('assets/art/panel-sky.svg')}" alt="">
      <div class="hello"><div class="lg">${markSVG()}SPORELINK</div><p data-chat-hint>Ask anything. Answers come from Claude, live.</p><div class="chips2"><button type="button" data-chat-q>What is Robinhood Chain?</button><button type="button" data-chat-q>Explain USDG in one line</button></div></div>
      <div class="conv chat" hidden><div class="msgs" data-chat-log aria-live="polite"></div></div>
    </div>
    <form class="composer" data-chat-form><label class="sr" for="chat-in">Message</label><textarea id="chat-in" rows="1" maxlength="2000" placeholder="Message Claude" autocomplete="off"></textarea><div class="chips"><span>Claude</span><span data-chat-state>Live</span><button type="submit" class="go" aria-label="Send">↑</button></div></form></div>
  </div></div>
</div>`;
}

function privacy() {
  const steps = [
    ['Your key stays with you', 'The gateway runs on your computer. Your OpenRouter key never leaves it except to OpenRouter.'],
    ['Private routing on request', 'One flag sends a key’s requests only to providers that keep no data.'],
    ['Every request on your disk', 'Model, provider, tokens and cost of each request, logged locally.'],
    ['Only what you publish is public', 'Tasks and answers stay private. The network sees the agent, never the work.'],
  ];
  const ck = I.check;
  const panes = [
    `<h3>Your gateway runs<br>on your computer.</h3>
     <div class="gbox"><small>Your computer · ~/.sporelink</small><div class="encl"><b>${ck}config.json</b><p>OpenRouter key · local keys · routes</p><small>Readable only by your user (mode 600)</small></div><small>${BRAND} servers: none involved</small></div>
     <p>The gateway is one open-source file. It sends each request to OpenRouter with your key and nothing anywhere else.</p><a class="lk" href="${u('gateway.html')}">About the gateway ${I.right}</a>`,
    `<h3>Private by flag.<br>Zero retention.</h3>
     <div class="route"><div>${I.laptop}Your gateway</div><div class="ln"><b></b></div><div>${I.server}No-log provider</div></div>
     <p class="enc" style="margin-top:22px"><code>sporelink keys add bot --private</code></p>
     <p>A private key asks OpenRouter for providers that do not collect data and keep zero retention, for every request it makes.</p><a class="lk" href="${u('docs/routing.html')}">Routing rules ${I.right}</a>`,
    `<h3>Know what you ran,<br>and what it cost.</h3>
     <div class="vrows"><div><span>Model</span><span>deepseek/deepseek-v4.1-flash</span></div><div><span>Served by</span><span>the provider OpenRouter picked</span></div><div><span>Tokens</span><span>in → out, per request</span></div><div><span>Cost</span><span>from OpenRouter’s usage report</span></div></div>
     <p>Every request is appended to <code>usage.jsonl</code> on your disk. <code>sporelink usage</code> sums it per key, model and provider.</p><a class="lk" href="${u('docs/gateway-keys.html')}">Keys and budgets ${I.right}</a>`,
    `<h3>Publish the agent.<br>Keep the work.</h3>
     <div class="vrows"><div><span>Public</span><span>${ck}name, job, face, settings, your handle</span></div><div><span>Private</span><span>${ck}your tasks and the answers</span></div><div><span>Counted</span><span>runs per day, by account ID</span></div><div><span>Chat</span><span>${ck}nothing saved</span></div></div>
     <p>When someone runs your agent, the answer goes to them alone. The network only counts that a run happened, for Spore Points.</p><a class="lk" href="${u('privacy.html')}">What is stored where ${I.right}</a>`,
  ];
  return `<section class="privacy" id="privacy"><canvas class="dots-canvas" data-dots="dark"></canvas>
  <div class="priv-in">
    <div class="priv-head">${eyebrow('Privacy', 'privacy.html')}<h2 class="title"><span>The privacy</span> <span class="sub">you choose.</span></h2><p class="lead">Keep your keys local, route to providers that keep nothing, and share only what you mean to.</p></div>
    <div class="steps" data-steps data-scrolly><div class="steps-sticky">
      <div class="slist">${steps.map(([b, s], i) => `<button class="${i ? '' : 'on'}"><b>${b}</b><span>${s}</span></button>`).join('')}</div>
      <div class="sview"><img class="shades" src="${u('assets/art/m-shades.svg')}" alt="">
        ${['priv-1', 'priv-2', 'priv-3', 'priv-4'].map((w, i) => `<img class="wash${i ? '' : ' on'}" src="${u(`assets/art/${w}.svg`)}" alt="" loading="lazy">`).join('')}
        <canvas class="px-edge" data-dots="edge"></canvas>
        ${panes.map((p, i) => `<div class="gl${i ? '' : ' on'}">${p}</div>`).join('')}
      </div>
    </div></div>
  </div></section>`;
}

const stall = `<svg viewBox="0 0 300 260" style="position:absolute;left:4%;bottom:0;width:62%" aria-hidden="true"><defs><filter id="st-f"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs><g filter="url(#st-f)">
<rect x="40" y="40" width="10" height="210" fill="#9a6b43"/><rect x="250" y="40" width="10" height="210" fill="#9a6b43"/>
<path d="M20,40 Q150,0 280,40 L280,70 Q150,40 20,70Z" fill="#7fd3c0" stroke="#2f7a6c" stroke-width="2"/>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${20 + i * 37.1},70 q18,16 37,0" fill="${i % 2 ? '#b5ecdf' : '#7fd3c0'}" stroke="#2f7a6c" stroke-width="1.5"/>`).join('')}
<rect x="30" y="170" width="240" height="18" fill="#b98757" stroke="#6b4426" stroke-width="2"/><rect x="40" y="188" width="220" height="62" fill="#a77447" stroke="#6b4426" stroke-width="2"/>
${[0, 1, 2, 3].map((i) => `<path d="M${46 + i * 54},${196 + (i % 2) * 6} h40" stroke="#8a5a33" stroke-width="2"/>`).join('')}
<rect x="60" y="88" width="72" height="34" rx="3" fill="#f3e8cf" stroke="#6b4426" stroke-width="2" transform="rotate(-6 96 105)"/><text x="96" y="112" font-family="Geist Mono,monospace" font-size="15" text-anchor="middle" fill="#4a2e1e" transform="rotate(-6 96 105)">+1 pt</text>
<ellipse cx="80" cy="166" rx="26" ry="10" fill="#c9974f"/><circle cx="72" cy="158" r="8" fill="#e0b84a"/><circle cx="86" cy="156" r="8" fill="#d6a63c"/>
<ellipse cx="220" cy="166" rx="26" ry="10" fill="#c9974f"/><circle cx="212" cy="157" r="8" fill="#6cbfae"/><circle cx="227" cy="156" r="8" fill="#8fd6c6"/>
<rect x="150" y="196" width="56" height="40" rx="6" fill="#d9e9e5" stroke="#6b6f72" stroke-width="2"/><circle cx="178" cy="226" r="2.5" fill="#6b6f72"/></g></svg>`;

const minis = `<svg viewBox="0 0 400 200" style="position:absolute;left:8%;right:8%;bottom:6%;width:84%" aria-hidden="true">${[[60, 120], [170, 140], [280, 118], [120, 70], [230, 76]].map(([x, y]) => `<g transform="translate(${x},${y})"><path d="M0,14 L36,0 L72,14 L36,28Z" fill="#e3f2ee" stroke="#7d9893" stroke-width="1.5"/><path d="M0,14 v18 L36,46 V28Z" fill="#cde4de" stroke="#7d9893" stroke-width="1.5"/><path d="M72,14 v18 L36,46 V28Z" fill="#bfd8d1" stroke="#7d9893" stroke-width="1.5"/><circle cx="50" cy="34" r="1.6" fill="#3fae98"/></g>`).join('')}
<path d="M96,148 C140,100 220,100 266,130" stroke="#7ce8cf" stroke-width="2" stroke-dasharray="4 5" fill="none"/></svg>`;

function takePart() {
  return `<section class="rail sec">
    ${eyebrow('Take part', 'publish.html')}
    ${title('Build an agent.', 'Share it with everyone.')}
    <p class="lead">Publish what you build, or team up with other creators in a Grove.</p>
    <div class="pcards">
      <div class="pcard"><div class="art"><img class="wash" src="${u('assets/art/panel-warm.svg')}" alt="">${stall}<img src="${u('assets/art/m-glasses.svg')}" alt="" style="position:absolute;left:28%;bottom:31%;width:20%">
        <div class="fcard" style="right:5%;top:8%"><div class="hd"><i></i>Your published agent</div><dl><div><dt>Job and settings</dt><dd>You choose</dd></div><div><dt>Who can run it</dt><dd>Everyone</dd></div><div><dt>${alt('Whose Claude answers', 'Whose AI answers')}</dt><dd>The runner’s</dd></div></dl><div class="flow" data-flow><b>Someone runs it</b> → <b>answer</b> → <b>+1 point</b></div></div></div>
        <h3>Publish your agent.</h3>
        <p>Launch an agent, then publish it to the network with one click. Every other person who runs it on a day earns you a Spore Point.</p>
        ${btn(`Publish an agent ${I.right}`, 'publish.html')}</div>
      <div class="pcard"><div class="art"><img class="wash" src="${u('assets/art/panel-sky.svg')}" alt="">${minis}
        <img src="${u('assets/art/m-bandana.svg')}" alt="" style="position:absolute;left:10%;bottom:30%;width:15%"><img src="${u('assets/art/m-red.svg')}" alt="" style="position:absolute;left:44%;bottom:40%;width:13%"><img src="${u('assets/art/m-headset.svg')}" alt="" style="position:absolute;right:9%;bottom:26%;width:15%;transform:scaleX(-1)">
        <div class="tagpill">Many creators. One Grove.<small>Shared name · combined points</small></div></div>
        <h3>Join a Grove. <span class="sub">Or start one</span></h3>
        <p>A Grove is a team of creators. Start one with a name and a line about it, invite people to join, and climb the Grove leaderboard together.</p>
        ${btn(`Explore Groves ${I.right}`, 'grove.html')}</div>
    </div>
  </section>`;
}

// the live network: who is online, the newest published agents and the top creators (filled in by live.js)
export function liveNet({ head = true } = {}) {
  return `<section class="rail sec" id="network">
    ${head ? `${eyebrow('The network, live', 'network.html')}${title('Agents made by people.', 'Run by everyone.')}<p class="lead" style="max-width:660px">${alt('People publish the agents they build. Anyone can run them, and every answer comes from the runner’s own Claude. Creators earn Spore Points when others use their work.', 'People publish the agents they build. Anyone can run them, and every answer comes from the runner’s own AI account. Creators earn Spore Points when others use their work.')}</p>` : ''}
    <div class="lnet" data-net-home>
      <div class="lnet-card lnet-on"><h4><span class="dotg"></span>Online now</h4><p class="lnet-big"><b data-online-n>1</b> <span data-online-word>person</span></p><p class="muted" data-online-where>with this site open, counting you.</p><a class="go" href="${u('network.html')}#online">See who ${I.right}</a></div>
      <div class="lnet-card lnet-agents"><h4>Newest agents</h4><ul class="lnet-list" data-net-latest><li class="muted">Loading the network…</li></ul><a class="go" href="${u('network.html')}#agents">All published agents ${I.right}</a></div>
      <div class="lnet-card lnet-top"><h4>Top creators</h4><ol class="lnet-list" data-net-top><li class="muted">Loading points…</li></ol><a class="go" href="${u('points.html')}">Leaderboard ${I.right}</a></div>
    </div>
  </section>`;
}

export default [{
  path: 'index.html', title: '', depth: 0, bodyClass: 'home',
  body: () => {
    const m = mascot({ id: 'hm', look: 'lost', part: 'face' });
    return `
<section class="hero" data-hero>
  <div class="paint">
    <div class="stage"><img class="bg" src="${u('assets/art/hero-day.svg')}" alt="" fetchpriority="high">
      <div class="clouds">${[[60, 52, 170, -20], [68, 44, 230, -130], [52, 40, 200, -75], [72, 58, 260, -190]].map(([t, w, d, dl], i) => `<img class="cloud" src="${u(`assets/art/cloud-${i + 1}.svg`)}" alt="" style="--top:${t}%;--w:${w}%;--dur:${d}s;--delay:${dl}s">`).join('')}</div>
      <img class="fore" src="${u('assets/art/hero-fore-day.svg')}" alt=""></div>
    <div class="night"><img class="bg" src="${u('assets/art/hero-night.svg')}" alt="" loading="lazy"><canvas class="flies"></canvas><img class="fore" src="${u('assets/art/hero-fore-night.svg')}" alt="" loading="lazy"></div>
  </div>
  <div class="mascot-hero" data-mascot title="Hello!"><svg viewBox="${m.viewBox}" role="img" aria-label="Sporelink mushroom mascot"><image href="${u('assets/art/m-hero-body.svg')}" x="0" y="0" width="204" height="222"/>${m.body}</svg></div>
  <button class="spore-btn" data-spore aria-label="Give the mushroom a spore"><img src="${u('assets/art/spore.svg')}" alt=""></button>
  <canvas class="reveal"></canvas>
  <div class="hero-c">
    <a class="pill" href="#launcher"><span class="nbadge" style="margin:0 6px 0 0">Live</span>Launch an AI agent and run it right now ${I.chevr}</a>
    <h1 class="hero-t"><span>The open</span> <span>intelligence network</span></h1>
    <div class="install" data-install>
      <div class="itabs" role="tablist"><button role="tab" aria-selected="true" data-i="agent">Launch an agent</button><button role="tab" aria-selected="false" data-i="gateway">Gateway</button><button role="tab" aria-selected="false" data-i="desktop">Desktop app</button></div>
      <div class="ipanel" data-ip="agent"><div class="irow"><span>Your own AI agent, live in a minute</span><a class="btn btn-fill" href="#launcher">Launch agent ${I.right}</a></div>
        <p class="inote">${alt('Runs on Claude, right in this page.', 'Runs right in this page, through your own OpenRouter account.')} <a href="${u('launch.html')}">How it works →</a></p></div>
      <div class="ipanel" data-ip="gateway" hidden><div class="irow"><code>npm install -g ./sporelink-gateway</code><button class="btn btn-fill" type="button" data-dl-cli>Download ${I.dl}</button></div>
        <p class="inote">Your own AI router on port 8377. Free, MIT, one file. <a href="${u('gateway.html')}">How it works →</a></p></div>
      <div class="ipanel" data-ip="desktop" hidden><div class="irow"><span>Sporelink as an app</span><button class="btn btn-fill" type="button" data-install-app>Install app</button></div>
        <p class="inote"><span data-install-note>${alt('Installs from the Claude desktop app on macOS, Windows and Linux.', 'Installs from Chrome, Edge or Safari, or to your phone’s home screen.')}</span> <a href="${u('desktop.html')}">What it does →</a></p></div>
    </div>
    ${caPill('ca-hero')}
  </div>
</section>
${statsBand()}
${labRow()}
<section class="rail sec lx-sec lx-home" id="launcher">
  ${eyebrow('Launch your agent', 'launch.html')}${title('Launch your agent.', 'Live in a minute.')}
  <p class="lead">${alt('Describe a job, give it a face and a daily limit, then run it. Your agent works right here on Claude, it is saved to your account, and one click publishes it to the network.', 'Describe a job, give it a face and a daily limit, then run it. Your agent works right here through your own OpenRouter account, with Claude or a free model. Sign in with your wallet and one click publishes it to the network.')}</p>
  ${launcher()}
  <p class="page-note lx-more"><a class="link" href="${u('launch.html')}">Templates and FAQ for agents ${I.right}</a></p>
</section>
${liveNet()}
${modelsSection()}
<section class="rail split">
  <div class="split-t">${eyebrow('Sporelink Gateway', 'gateway.html')}${title('Be your own', 'AI router.')}
    <p class="lead">One endpoint on your computer for every AI tool you use, routed across ${MARKET.models} models and ${MARKET.providers} providers with your own OpenRouter key. Free and open source.</p>
    <ul class="feats"><li>${I.lock}A key and a daily budget for each agent or tool</li><li>${I.route}Route by price, speed, latency or privacy</li><li>${I.plug}OpenAI and Anthropic formats: Claude Code, Codex, SDKs</li><li>${I.chart}Every request logged on your disk, with its cost</li></ul>
    <p class="status-note"><span class="status-dot"></span>Version 1.1 · Node.js 18 or newer · macOS, Windows, Linux</p>
    <div class="btns"><button class="btn btn-fill" type="button" data-dl-cli>Download the gateway ${I.dl}</button>${btn('How it works', 'gateway.html', 'ghost')}</div></div>
  <div class="split-v"><img class="wash" src="${u('assets/art/panel-flowers.svg')}" alt="">${gatewayMock()}</div>
</section>
<div class="gap rail"></div>
<section class="rail split flip" id="chat">
  <div class="split-t">${eyebrow('Sporelink Chat', 'desktop.html')}${title('Ask anything,', 'right now.')}
    <p class="lead">${alt('This chat is live. Type a question and the answer streams back from Claude as it is written.', 'This chat is live. Connect your OpenRouter account once, type a question, and the answer streams back as it is written. Free models cost nothing.')}</p>
    <ul class="feats"><li>${I.chat}Real answers, streamed word by word</li><li>${I.lock}Nothing is saved: the conversation lives in this tab</li><li>${I.laptop}Install the site as a desktop app to keep it one click away</li><li>${I.user}Claude asks you once before this page may use it</li></ul>
    <div class="btns"><a class="btn btn-fill" href="#chat-in">Start chatting</a>${btn('Desktop app', 'desktop.html', 'ghost')}</div></div>
  <div class="split-v"><img class="wash" src="${u('assets/art/panel-reeds.svg')}" alt="">${desktopMock()}</div>
</section>
<div class="gap rail"></div>
${privacy()}
${takePart()}
${faq(HOME_FAQ.map(([q, a]) => [q, a.replace('{{cheaper}}', MARKET.cheaper)]))}
${cta()}
<div class="rail" style="height:24px"></div>`;
  },
}];
