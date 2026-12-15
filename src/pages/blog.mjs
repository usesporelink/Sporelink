import { I, u, btn, title, eyebrow, cta, mascotImg, esc, alt } from '../ui.mjs';
import { MODELS, MARKET, CH, big, usd } from '../real.mjs';

// Posts. Figures quoted in posts come from the real snapshots in src/real.mjs.
const top3 = MODELS.filter((m) => m.prov).slice(0, 3);
const POSTS = [
  {
    slug: 'live-today', cat: 'Announcement', date: '2026-12-14', read: 3, art: 'scene-river.svg', m: 'bandana',
    t: 'Everything on Sporelink is live',
    d: 'No previews and no waitlists for things that do not exist: every feature on the site works today. Here is the list, and what we took out.',
    body: [
      ['p', 'We rebuilt Sporelink around one rule: if it is on the site, you can use it now. Everything else came out.'],
      ['h2', 'Live now'],
      ['ul', [
        `<a href="../network.html">The network</a>: see who has the site open, browse every published agent and run any of them ${alt('on your own Claude', 'through your own OpenRouter account')}.`,
        `<a href="../launch.html">The agent launcher</a>: build an agent with a job and a daily limit, run it ${alt('on Claude', 'with Claude or a free model')}, keep it in your account.`,
        '<a href="../publish.html">Publishing</a>, <a href="../points.html">Spore Points</a> and <a href="../grove.html">Groves</a>: share agents, earn a creator score, team up.',
        '<a href="../gateway.html">The Sporelink Gateway</a>: a free, open-source AI router you download and run on your computer.',
        `<a href="../prices.html">Live prices</a> for ${MARKET.models} models and <a href="../stats.html">SporeStats</a> for Robinhood Chain and USDG.`,
      ]],
      ['h2', 'Taken out'],
      ['p', 'The SPORE token, staking, emissions and USDG payouts to providers, together with the pages describing a peer-to-peer protocol that was not running. None of it existed, so none of it is on the site any more. Spore Points remain, as a score with no cash value.'],
      ['cta', ['See the network live', 'network.html']],
    ],
  },
  {
    slug: 'gateway', cat: 'Announcement', date: '2026-12-14', read: 4, art: 'panel-flowers.svg', m: 'headset',
    t: 'The Sporelink Gateway: your own AI router',
    d: `One endpoint on your computer for every AI tool, routed across ${MARKET.models} models with your own OpenRouter key. Free and open source.`,
    body: [
      ['p', 'The gateway is a single Node.js file with no dependencies. Run it and you get an OpenAI- and Anthropic-compatible endpoint on port 8377, in front of the whole model market on OpenRouter.'],
      ['h2', 'Why run one'],
      ['ul', ['A local key for every agent and tool, each with a daily dollar budget', 'Routing by price, speed or latency, per key', 'A private mode that only uses providers keeping no data', 'Every request logged on your disk with its model, provider, tokens and cost', 'sporelink claude and sporelink codex to launch your coding agent through it']],
      ['h2', 'What it is not'],
      ['p', 'It is not a hosted service. There is no Sporelink account and no Sporelink server in the path: requests go from your computer to OpenRouter, paid from your own credit.'],
      ['cta', ['Download the gateway', 'gateway.html#download']],
    ],
  },
  {
    slug: 'spore-points', cat: 'Announcement', date: '2026-12-14', read: 3, art: 'scene-poppies.svg', m: 'crown',
    t: 'Spore Points: a score for people who build agents',
    d: 'Publish an agent. Every other person who runs it on a day earns you a point. The leaderboard is computed live, in your browser.',
    body: [
      ['p', 'The network is made of agents people publish. Spore Points are how creators see that their work is used.'],
      ['h2', 'The rule'],
      ['p', 'One point for each other person who runs one of your agents on a UTC day. Your own runs do not count, and running an agent twenty times in a day counts once.'],
      ['h2', 'Open by design'],
      ['p', 'Every run record (which account ran which agent on which day) is readable by anyone with the page, and the leaderboard is computed from them in your browser. Tasks and answers are never recorded. Points have no cash value.'],
      ['cta', ['See the leaderboard', 'points.html']],
    ],
  },
  {
    slug: 'usdg-on-robinhood-chain', cat: 'Research', date: '2026-12-14', read: 4, art: 'scene-pond.svg', m: 'glasses',
    t: 'USDG on Robinhood Chain, by the numbers',
    d: `${big(CH.usdg.hour.transfers)} transfers and $${big(CH.usdg.hour.volume)} moved in one hour: how Robinhood Chain and its dollar behave.`,
    body: [
      ['p', `Sporelink is built around Robinhood Chain. We read these figures straight from the chain on ${CH.when}.`],
      ['h2', 'The chain'],
      ['ul', [`Blocks arrive every ${CH.blockSec.toFixed(3)} seconds on average, measured over the last 200,000 blocks.`, `Gas cost ${+CH.gwei.toFixed(4)} gwei, paid in ETH: a simple transfer costs a small fraction of a cent.`, `About ${CH.tps} user transactions per second at the time of the snapshot.`]],
      ['h2', 'The dollar'],
      ['ul', [`USDG (Global Dollar), issued by Paxos, has a total supply of $${big(CH.usdg.totalSupply)} on Robinhood Chain.`, `In the hour before the snapshot it moved ${CH.usdg.hour.transfers.toLocaleString('en-US')} times, for $${big(CH.usdg.hour.volume)} in total, between ${CH.usdg.hour.senders.toLocaleString('en-US')} sending addresses.`]],
      ['h2', 'Check it yourself'],
      ['p', 'The gateway reads the chain directly: <code>sporelink chain</code> prints the live block, block time, gas and transaction rate, and <code>sporelink usdg 0x…</code> the USDG balance of any address.'],
      ['cta', ['Open SporeStats', 'stats.html#usdg']],
    ],
  },
  {
    slug: 'model-market', cat: 'Research', date: '2026-12-14', read: 4, art: 'scene-meadow.svg', m: 'sleepy',
    t: 'The AI model market, in numbers',
    d: `${MARKET.models} models, ${MARKET.providers} providers and ${MARKET.cheaper} models where a provider beats the listed price.`,
    body: [
      ['p', `The gateway routes across this market, so we measured it: every model and every provider endpoint listed on OpenRouter’s public API on ${MARKET.when}.`],
      ['h2', 'Supply is already plural'],
      ['ul', [`${MARKET.models} models from ${MARKET.labs} labs, ${MARKET.open} of them with open weights that anyone can serve.`, `${MARKET.providers} inference providers serve at least one of them.`, `The most widely served models: ${top3.map((m) => `${m.name} (${m.prov} providers)`).join(', ')}.`]],
      ['h2', 'Competition shows up in the price'],
      ['p', `For ${MARKET.cheaper} models, at least one provider charges less than the listed price. Among paid models the median cheapest output price is ${usd(MARKET.medianOut)} per million tokens. Route a gateway key with <code>--route price</code> to get the cheapest provider on every request.`],
      ['cta', ['Compare every model', 'prices.html']],
    ],
  },
];

const CATS = ['Announcement', 'Research'];
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const slug = (s) => s.toLowerCase();

function renderBody(blocks) {
  return blocks.map(([k, v]) => {
    if (k === 'p') return `<p>${v}</p>`;
    if (k === 'h2') return `<h2>${v}</h2>`;
    if (k === 'ul') return `<ul>${v.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    if (k === 'quote') return `<p class="bigq" style="font-size:34px;margin:34px 0">“${v}”</p>`;
    if (k === 'cta') return `<p style="margin-top:28px">${btn(`${v[0]} ${I.right}`, v[1])}</p>`;
    return '';
  }).join('');
}

export default [
  {
    path: 'blog.html', title: 'Blog', desc: 'What is new on Sporelink, and research on the AI model market and Robinhood Chain.',
    body: () => `
<section class="rail sec nob">${eyebrow('Blog')}${title('Notes from', 'the network.', 'h1')}<p class="lead">What is new on Sporelink, and research on the model market and Robinhood Chain.</p>
<a class="feat" href="${u(`blog/${POSTS[0].slug}.html`)}" data-rv><div class="feat-v"><img class="wash" src="${u('assets/art/' + POSTS[0].art)}" alt="">${mascotImg(POSTS[0].m, 'left:50%;bottom:6%;width:22%;translate:-50% 0')}</div><div class="feat-t"><p class="cat">${POSTS[0].cat} · ${fmtDate(POSTS[0].date)}</p><h2 class="title sm">${POSTS[0].t}</h2><p class="lead">${POSTS[0].d}</p><span class="link">Read post ${I.right}</span></div></a>
<div class="filters" data-filters="#posts">${['all', ...CATS].map((c, i) => `<button class="chipb${i ? '' : ' on'}" data-f="${slug(c)}">${c === 'all' ? 'All' : c}</button>`).join('')}</div>
<div class="posts" id="posts">${POSTS.slice(1).map((p) => `<a class="post" data-cat="${slug(p.cat)}" href="${u(`blog/${p.slug}.html`)}"><div><p class="cat">${p.cat.toUpperCase()}</p><p class="dt">${fmtDate(p.date)} · ${p.read} min</p></div><div><h3>${p.t}</h3><p>${p.d}</p></div><span class="go">Read ${I.right}</span></a>`).join('')}</div>
</section>${cta()}`,
  },
  ...POSTS.map((p, i) => ({
    path: `blog/${p.slug}.html`, title: p.t, desc: p.d,
    body: () => {
      const next = POSTS[(i + 1) % POSTS.length], prev = POSTS[(i - 1 + POSTS.length) % POSTS.length];
      return `<article class="article">
<p class="crumbs"><a href="${u('blog.html')}">Blog</a> / <span>${p.cat}</span></p>
<h1 class="title" style="font-size:clamp(36px,5vw,52px);line-height:1"><span>${p.t}</span></h1>
<p class="lead" style="max-width:none">${p.d}</p>
<div class="meta" style="margin-top:18px"><span>${fmtDate(p.date)}</span><span>·</span><span>${p.read} min read</span><span>·</span><span>Sporelink team</span></div>
<div class="cover"><img class="wash" src="${u('assets/art/' + p.art)}" alt="" style="width:100%;height:100%;object-fit:cover">${mascotImg(p.m, 'left:50%;bottom:4%;width:18%;translate:-50% 0')}</div>
<div class="prose">${renderBody(p.body)}</div>
<div class="row" style="margin-top:36px;gap:8px"><button class="btn btn-ghost" data-copy-url>${I.copy} Copy link</button><a class="btn btn-ghost" href="https://x.com/intent/tweet?text=${encodeURIComponent(p.t)}&amp;via=usesporelink" target="_blank" rel="noopener">${I.x} Share</a></div>
<div class="dnext"><a href="${u(`blog/${prev.slug}.html`)}"><small>Previous</small><b>${esc(prev.t)}</b></a><a href="${u(`blog/${next.slug}.html`)}"><small>Next</small><b>${esc(next.t)}</b></a></div>
</article>${cta()}`;
    },
  })),
];
