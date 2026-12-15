import { INTEGRATIONS } from '../data.mjs';
import { MARKET } from '../real.mjs';
import { I, u, btn, title, phero, sec, head, cardx, faq, terminal, toolBadge, alt } from '../ui.mjs';

// ---------- launcher data (read by static/js/live.js) ----------
const TPLS = {
  scout: { label: 'Research scout', name: 'spore-scout', avatar: 'glasses', tier: 'complex', style: 'brief', tone: 'plain', limit: 5, length: 'medium',
    job: 'Researches a topic, weighs the main viewpoints and writes a short brief that separates what is well established from what is uncertain.',
    task: 'What should a small online shop know before accepting stablecoin payments?' },
  support: { label: 'Support desk', name: 'help-desk', avatar: 'headset', tier: 'quick', style: 'email', tone: 'friendly', limit: 10, length: 'short',
    job: 'Answers customer questions politely and clearly, asks for what it needs to know, and says when a person should take over.',
    task: 'A customer writes: “I was charged twice for my order #4821 and I want my money back today.” Draft the reply.' },
  coder: { label: 'Code reviewer', name: 'pr-reviewer', avatar: 'shades', tier: 'complex', style: 'bullets', tone: 'plain', limit: 8, length: 'medium',
    job: 'Reviews code for bugs, security problems and unclear parts, ranks what it finds by severity and suggests a fix for each.',
    task: 'Review this function:\n\nfunction avg(xs) {\n  let s = 0;\n  for (let i = 0; i <= xs.length; i++) s += xs[i];\n  return s / xs.length;\n}' },
  digest: { label: 'Market digest', name: 'morning-digest', avatar: 'bandana', tier: 'default', style: 'bullets', tone: 'plain', limit: 4, length: 'medium',
    job: 'Turns notes, headlines or figures you paste in into a plain-English digest. It summarises and explains; it never gives trading advice.',
    task: 'Explain in plain English what a stablecoin’s total supply tells you, and what it does not.' },
  community: { label: 'Community bot', name: 'grove-buddy', avatar: 'crown', tier: 'quick', style: 'brief', tone: 'friendly', limit: 20, length: 'short',
    job: 'Welcomes new members, answers common questions about the community and keeps the tone friendly.',
    task: 'Write a warm two-sentence welcome for someone who just joined a community about open AI infrastructure.' },
  custom: { label: 'Custom agent', name: 'my-agent', avatar: 'red', tier: 'default', style: 'brief', tone: 'plain', limit: 5, length: 'medium', job: '', task: '' },
};
const AVATARS = [['bandana', 'Bandana'], ['glasses', 'Glasses'], ['headset', 'Headset'], ['shades', 'Shades'], ['crown', 'Crown'], ['red', 'Red cap']];
const TIERS = [['quick', 'Fast', 'Quick answers for simple, frequent jobs'], ['default', 'Balanced', 'Good for most work'], ['complex', 'Deep', 'Slower, for hard reasoning and long reviews']];
const STYLES = [['brief', 'Short brief'], ['bullets', 'Bullet points'], ['table', 'Table'], ['email', 'Ready-to-send message']];
const TONES = [['plain', 'Plain'], ['friendly', 'Friendly'], ['formal', 'Formal']];
const LENGTHS = [['short', 'Short (about 120 words)'], ['medium', 'Medium (about 300 words)'], ['long', 'Long (about 700 words)']];
const t0 = TPLS.scout;
const av = (n) => u(`assets/art/m-${n}.svg`);
const radios = (name, list, sel, two) => `<div class="lx-route${two ? ' two' : ''}">${list.map(([k, n, d]) => `<label><input type="radio" name="${name}" value="${k}"${k === sel ? ' checked' : ''}><b>${n}</b>${d ? `<small>${d}</small>` : ''}</label>`).join('')}</div>`;
const select = (name, list, sel) => `<select class="input" name="${name}">${list.map(([k, n]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${n}</option>`).join('')}</select>`;

export const launcher = () => `
<div class="lx" data-agent>
  <div class="lx-main">
    <div class="lx-mine" data-mine hidden><span class="lx-mine-h">Your agents</span><div class="lx-mine-list" data-mine-list></div></div>
    <div class="lx-tpl" role="group" aria-label="Start from a template">${Object.entries(TPLS).map(([k, t]) => `<button type="button" class="chipb${k === 'scout' ? ' on' : ''}" data-tpl="${k}">${t.label}</button>`).join('')}</div>
    <div class="lx-tabs" role="tablist">${['Identity', 'Brain', 'Limits', 'Launch'].map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-step="${i}"><span>${i + 1}</span>${s}</button>`).join('')}</div>

    <div class="lx-pane" data-p="0">
      <label class="lx-f"><span>Agent name</span><input class="input" name="name" value="${t0.name}" maxlength="32" autocomplete="off" spellcheck="false"><small>Lowercase letters, numbers and dashes.</small></label>
      <label class="lx-f"><span>What should it do?</span><textarea class="input" name="job" rows="3" maxlength="600" placeholder="Describe the job in a sentence or two.">${t0.job}</textarea></label>
      <div class="lx-f"><span>Pick a face</span><div class="lx-av">${AVATARS.map(([k, n]) => `<label title="${n}"><input type="radio" name="avatar" value="${k}"${k === t0.avatar ? ' checked' : ''}><img src="${av(k)}" alt="${n}" loading="lazy"></label>`).join('')}</div></div>
    </div>

    <div class="lx-pane" data-p="1" hidden>
      <div class="lx-f"><span>Thinking power</span>${radios('tier', TIERS, t0.tier)}<small>${alt('Every run is answered by Claude. Deeper thinking takes longer.', 'On this website, Fast, Balanced and Deep use Claude Haiku, Sonnet and Opus through your OpenRouter account. Pick a free model in the AI settings to pay nothing.')}</small></div>
      <div class="lx-2">
        <label class="lx-f"><span>Answer style</span>${select('style', STYLES, t0.style)}</label>
        <label class="lx-f"><span>Tone</span>${select('tone', TONES, t0.tone)}</label>
      </div>
    </div>

    <div class="lx-pane" data-p="2" hidden>
      <label class="lx-f"><span>Runs per day <b data-out="limit">${t0.limit}</b></span><input type="range" name="limit" min="1" max="25" value="${t0.limit}"><small>A hard limit. Runs are refused once it is reached, until midnight UTC.</small></label>
      <label class="lx-f"><span>Answer length</span>${select('length', LENGTHS, t0.length)}</label>
      <label class="lx-check"><input type="checkbox" name="unsure" checked><span>Say plainly when it is not sure, instead of guessing</span></label>
    </div>

    <div class="lx-pane" data-p="3" hidden>
      <div class="lx-f"><span>Where it is saved</span><p class="lx-where" data-out="where">Checking…</p></div>
      <label class="lx-f"><span>First task</span><textarea class="input" name="task" rows="4" maxlength="4000" placeholder="What should it do first?">${t0.task}</textarea><small>It runs as soon as you launch. You can give it new tasks afterwards.</small></label>
    </div>

    <p class="lx-err" role="alert" hidden></p>
    <div class="lx-nav"><button type="button" class="btn btn-ghost" data-prev hidden>Back</button><button type="button" class="btn btn-fill" data-next>Continue ${I.right}</button><button type="button" class="btn btn-fill" data-go-launch hidden>Launch agent ${I.spark}</button></div>

    <div class="lx-con" data-console hidden>
      <div class="term"><div class="term-h"><span class="dotg"></span><span data-out="conname"></span><span class="term-t" data-out="contier"></span></div>
        <div class="lx-output" data-output aria-live="polite"></div>
        <p class="lx-runmeta" data-out="runmeta"></p>
      </div>
      <form class="lx-ask" data-ask><label class="sr" for="lx-task">New task</label><textarea class="input" id="lx-task" rows="2" maxlength="4000" placeholder="Give it a new task"></textarea><div class="lx-ask-b"><button type="submit" class="btn btn-fill" data-run>Run ${I.spark}</button><button type="button" class="btn btn-ghost" data-stop hidden>Stop</button></div></form>
      <div class="lx-hist" data-hist hidden><b>Recent runs</b><ol data-hist-list></ol></div>
      <div class="lx-pub" data-pub><div class="lx-pub-row"><span class="lx-pubstate" data-out="pubstate">Not published</span><button type="button" class="btn btn-fill btn-sm" data-publish>Publish to the network ${I.spark}</button><button type="button" class="link" data-unpublish hidden>Unpublish</button></div>
        <form class="lx-handle" data-pub-handle hidden><label for="lx-handle">Pick a creator handle. Others see it next to your agents.</label><div class="lx-handle-r"><input class="input" id="lx-handle" name="handle" required minlength="2" maxlength="24" pattern="[A-Za-z0-9_.\\-]{2,24}" autocomplete="off" placeholder="your-handle"><button type="submit" class="btn btn-fill btn-sm">Publish</button></div></form>
        <p class="lx-err" data-pub-err role="alert" hidden></p></div>
      <div class="btns" style="margin-top:14px"><button type="button" class="btn btn-ghost" data-edit>Edit agent</button><button type="button" class="btn btn-ghost" data-again>New agent</button><button type="button" class="link lx-del" data-del>Delete this agent</button></div>
    </div>
  </div>

  <aside class="lx-card" aria-live="polite">
    <div class="lx-card-top"><div class="lx-face"><img data-out="img" src="${av(t0.avatar)}" alt=""></div><div><span class="lx-status" data-out="status"><i></i>Draft</span><h3 data-out="name">${t0.name}</h3><p data-out="tpl">${t0.label}</p></div></div>
    <p class="lx-job" data-out="job">${t0.job}</p>
    <dl>
      <div><dt>Brain</dt><dd data-out="brain"></dd></div>
      <div><dt>Style</dt><dd data-out="styler"></dd></div>
      <div><dt>Length</dt><dd data-out="lengthr"></dd></div>
      <div><dt>Daily limit</dt><dd data-out="limitr"></dd></div>
      <div><dt>Saved in</dt><dd data-out="savedin">Not saved yet</dd></div>
    </dl>
    <div class="lx-meter"><span>Today</span><div><i data-out="meter"></i></div><b data-out="used">0 runs</b></div>
  </aside>
  <script type="application/json" data-lx>${JSON.stringify({ tpls: TPLS, tiers: Object.fromEntries(TIERS.map(([k, n]) => [k, n])), styles: Object.fromEntries(STYLES), tones: Object.fromEntries(TONES), lengths: Object.fromEntries(LENGTHS) }).replace(/</g, '\\u003c')}</script>
</div>`;

const heroArt = `<div class="lx-hero-art" aria-hidden="true">
  ${[[18, 0, 5.2], [32, 1.6, 6.4], [47, 0.8, 5.8], [61, 2.4, 6.8], [74, 1.2, 5.5], [86, 3, 6.1]].map(([x, d, t]) => `<img class="lx-spore" src="${u('assets/art/spore.svg')}" alt="" style="--x:${x}%;--d:${d}s;--t:${t}s">`).join('')}
  <img class="lx-pilot" src="${av('headset')}" alt="">
  <div class="tagpill lx-pill"><span class="lx-dot"></span>agent “spore-scout” is ready<small>${alt('runs on Claude · saved to your account', 'runs through OpenRouter · yours to publish')}</small></div>
</div>`;

const steps = [
  ['Describe it', 'Give your agent a name, a job and a face. Start from a template or from scratch.'],
  ['Choose its brain', 'Fast, Balanced or Deep thinking, an answer style and a tone. Every run is answered by Claude.'],
  ['Set hard limits', 'Runs per day and answer length. When the limit is reached, the agent stops until midnight UTC.'],
  ['Launch, run, publish', alt('It is saved to your Claude account, privately, and does its first task straight away. Publish it when you want others to use it.', 'It is saved in this browser, or privately in your Sporelink account once you sign in with your wallet, and does its first task straight away. Publish it when you want others to use it.')],
];

const TIERN = Object.fromEntries(TIERS.map(([k, n]) => [k, n]));
const tplCards = Object.entries(TPLS).map(([k, t]) => `<div class="cardx lx-tcard" data-rv><img class="lx-tface" src="${av(t.avatar)}" alt="" loading="lazy"><span class="meta">${TIERN[t.tier]} · ${STYLES.find((x) => x[0] === t.style)[1]}</span><h3>${t.label}</h3><p>${t.job || 'Start blank: pick a face, a brain and a limit, and describe the job in your own words.'}</p><p class="lx-tcost">${t.limit} runs a day</p><button type="button" class="go" data-use-tpl="${k}">Use this template ${I.right}</button></div>`).join('');

const intg = ['langchain-python', 'vercel-ai-sdk', 'codex', 'curl'].map((s) => {
  const it = INTEGRATIONS.find((x) => x.slug === s);
  return cardx({ t: it.name, p: it.desc, href: `integrations/${s}.html`, go: 'Setup guide', ic: toolBadge(s, 24) });
}).join('');

export default [{
  path: 'launch.html', title: 'Launch your agent',
  desc: 'Launch an AI agent in a minute: give it a job, a face and hard daily limits, and it runs right away. Publish it to the network when you are ready.',
  body: () => `
${phero({ eb: 'Launch your agent', a: 'Launch your agent.', b: 'Live in a minute.', lead: alt('Describe a job, choose how hard it should think and set a daily limit. Your agent runs right here on Claude, it is saved privately to your account, and one click publishes it to the network.', 'Describe a job, choose how hard it should think and set a daily limit. Your agent runs right here through your own OpenRouter account, with Claude or a free model. Sign in with your wallet to keep it in your account and publish it to the network.'), btns: `${btn(`Open the launcher ${I.right}`, '#launcher')}${btn('Agent docs', 'docs/agents.html', 'ghost')}`, art: 'scene-night.svg', side: heroArt })}

${sec(`${head('How it works', 'From idea to live agent', 'in four steps.')}
<ol class="lx-steps">${steps.map(([b, p], i) => `<li data-rv><span class="n">${String(i + 1).padStart(2, '0')}</span><b>${b}</b><p>${p}</p></li>`).join('')}</ol>`)}

<section class="rail sec lx-sec" id="launcher">
  ${head('The launcher', 'Build it here.', 'Then put it to work.', alt('This is the real thing: launching saves your agent and runs its first task on Claude. Claude asks you once before this page may use it. Nothing here costs money or needs a wallet.', 'This is the real thing: launching saves your agent (in this browser, or in your account once you sign in with your wallet) and runs its first task right away. On this website it runs through your own OpenRouter account: free models cost nothing, Claude uses your OpenRouter credit. Nothing is paid to Sporelink.'))}
  ${launcher()}
</section>

${sec(`${head('Templates', 'Start from an agent', 'that already works.', 'Each template comes with a job, a brain, a style and a limit that suit the work, plus a first task to try. Change anything before you launch.')}
<div class="grid3 lx-tgrid" style="margin-top:40px">${tplCards}</div>`)}

${sec(`${head('What you get', 'Everything here', 'works today.')}
<div class="grid3" style="margin-top:44px">
${cardx({ ic: 'spark', t: 'Runs now', p: 'Launch an agent and it answers straight away, streamed as it writes.', meta: 'Live' })}
${cardx({ ic: 'lock', t: 'Hard daily limits', p: 'Each agent has a run limit it cannot pass. The count resets at midnight UTC.', meta: 'Live' })}
${cardx({ ic: 'user', t: 'Private to you', p: alt('Agents and their runs are saved under your own account. Nobody else can open them, the site owner included.', 'Agents and their runs are kept in this browser, or under your own account once you sign in with your wallet. Nobody else can open them through the site.'), meta: 'Live' })}
${cardx({ ic: 'grid', t: 'Publish in one click', p: 'Share an agent with the network. Anyone can run it on their own Claude; your runs stay private.', meta: 'Live', href: 'publish.html', go: 'Publishing' })}
${cardx({ ic: 'coin', t: 'Spore Points', p: 'Each other person who runs your agent on a day earns you a point on the live leaderboard. No cash value.', meta: 'Live', href: 'points.html', go: 'Leaderboard' })}
${cardx({ ic: 'plug', t: 'Agents in your code', p: 'Building agents in Python or JavaScript? Give each one a gateway key with its own budget and model rules.', meta: 'Live', href: 'gateway.html', go: 'Gateway' })}
</div>`)}

<section class="rail split"><div class="split-t">${title('Agents in', 'your own code?')}<p class="lead">Run the Sporelink Gateway on your computer and give each agent its own key, daily budget and model allowlist. Any framework that speaks the OpenAI or Anthropic API works.</p>
<div class="grid2 lx-intg" style="margin-top:26px">${intg}</div></div>
<div class="split-v"><img class="wash" src="${u('assets/art/panel-ferns.svg')}" alt="">${terminal(['$ sporelink keys add my-agent --budget 2 --route price', 'created my-agent: sl-…', '$ sporelink start --detach', '$ export OPENAI_BASE_URL="http://127.0.0.1:8377/v1"', '$ export OPENAI_API_KEY="sl-…"'], 'Sporelink Gateway')}</div>
</section>

${faq([
  ['What does “launch” actually do?', alt('It saves your agent (its name, job, face and limits) to your Claude account and runs its first task on Claude. Afterwards you can give it new tasks from the same box, and see its recent runs.', 'It saves your agent (its name, job, face and limits) in this browser, or in your Sporelink account when you are signed in with your wallet, and runs its first task through your OpenRouter account. Afterwards you can give it new tasks from the same box, and see its recent runs.')],
  ['Which AI answers?', alt('Claude, through the page you are on. Fast, Balanced and Deep choose how much thinking it does. Claude asks you once before this page may use it.', 'On usesporelink.com, the model you pick in the AI settings, through your own OpenRouter account: Claude Haiku, Sonnet or Opus for Fast, Balanced and Deep, or a free model. Inside Claude, it is your own Claude.')],
  ['Who can see my agents?', alt('Only you. They are stored in a private part of this page’s database tied to your account. If Claude cannot save there, the agent is kept in this browser instead, and the launcher says so.', 'Only you. They are kept in this browser, or once you sign in with your wallet, in a private part of the network’s database tied to your account. Published copies are public; your runs and answers never are.')],
  ['Does it cost anything?', alt('No. Nothing on this page asks for money, a card or a wallet. The daily limit exists to keep each agent’s work in bounds.', 'Not to Sporelink. Free models cost nothing. Claude models are paid from your own OpenRouter credit, and the key this site gets can spend at most $5 unless you change that. The daily limit keeps each agent’s work in bounds.')],
  ['Can it browse the web or use tools?', 'No. It works from Claude’s own knowledge and says when something may be out of date. Paste the material in your task when it needs a source.'],
  ['What does publishing share?', `The agent’s name, job, face and settings, under a handle you choose. Never your tasks or its answers. ${alt('Publishing needs contributor access to this page.', 'Publishing needs a wallet sign-in: a free signed message, never a transaction.')} <a href="publish.html">More on publishing</a>.`],
])}

<section class="cta-wrap rail"><div class="cta"><canvas class="dots-canvas" data-dots="cta"></canvas><div class="cta-in">
  <h2 class="title"><span>Your agent,</span> <span class="sub">on the open network.</span></h2>
  <p>Give it a job and a limit. Then let it work, and share it.</p>
  <div class="row-c">${btn(`Open the launcher ${I.right}`, '#launcher')}${btn('Browse the network', 'network.html#agents', 'ghost')}</div>
</div></div></section>
`,
}];
