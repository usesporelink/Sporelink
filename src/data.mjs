// Site-wide content for Sporelink. Market and chain figures live in src/real.mjs.
export const BRAND = 'Sporelink';
export const X_HANDLE = 'usesporelink';
export const X_URL = `https://x.com/${X_HANDLE}`;
// the code on GitHub: the website, the gateway, and the profile page
export const GH_URL = 'https://github.com/usesporelink';
export const GH_SITE = `${GH_URL}/Sporelink`;
export const GH_GATEWAY = `${GH_URL}/gateway`;
// The public copy of the site, for canonical links, link previews and the sitemap.
export const SITE_URL = 'https://usesporelink.com/';
// Pages kept out of search engines and the sitemap.
export const NOINDEX = ['admin.html', '404.html'];
export const PORT = 8377;

export const NAV = [
  { label: 'Network', href: 'network.html', badge: 'Live' },
  {
    label: 'Agents', menu: [
      { label: 'Launch an agent', sub: 'Build one in a minute and run it right away', href: 'launch.html' },
      { label: 'Publish an agent', sub: 'Share it with the network and earn Spore Points', href: 'publish.html' },
      { label: 'Groves', sub: 'Teams of creators who publish together', href: 'grove.html' },
      { label: 'Spore Points', sub: 'The live leaderboard', href: 'points.html' },
    ],
  },
  { label: 'Gateway', href: 'gateway.html' },
  { label: 'Live prices', href: 'prices.html' },
  { label: 'Docs', href: 'docs/index.html' },
];

export const FOOTER = [
  { title: 'Product', links: [['Sporelink Gateway', 'gateway.html'], ['Desktop app', 'desktop.html'], ['Integrations', 'integrations.html'], ['For coding', 'coding.html'], ['For agents', 'agents.html'], ['Live prices', 'prices.html']] },
  { title: 'Network', links: [['Live network', 'network.html'], ['Launch an agent', 'launch.html'], ['Publish an agent', 'publish.html'], ['Groves', 'grove.html'], ['Spore Points', 'points.html'], ['SporeStats', 'stats.html'], ['Privacy', 'privacy.html']] },
  { title: 'Resources', links: [['Get started', 'get-started.html'], ['Docs', 'docs/index.html'], ['Blog', 'blog.html'], ['Ecosystem', 'ecosystem.html'], ['Brand', 'brand.html'], ['X @usesporelink', 'https://x.com/usesporelink', true], ['GitHub', 'https://github.com/usesporelink', true]] },
  { title: 'Legal', links: [['Terms of Service', 'terms.html'], ['Privacy Policy', 'privacy-policy.html']] },
];

// lab glyphs: simple geometric marks (not third-party logos)
export const LABS = {
  oa: { name: 'Open lab', svg: '<g fill="none" stroke="#1d1d1b" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M4.6 7.7l14.8 8.6M4.6 16.3l14.8-8.6"/></g>' },
  an: { name: 'Spark lab', svg: '<g stroke="#d9734c" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></g>' },
  gg: { name: 'Prism lab', svg: '<path d="M12 3a9 9 0 0 1 9 9h-9z" fill="#4c8bf5"/><path d="M21 12a9 9 0 0 1-9 9v-9z" fill="#34a853"/><path d="M12 21a9 9 0 0 1-9-9h9z" fill="#fbbc05"/><path d="M3 12a9 9 0 0 1 9-9v9z" fill="#ea4335"/><circle cx="12" cy="12" r="3.6" fill="#fff"/>' },
  ds: { name: 'Deep lab', svg: '<path d="M2.5 13c3-5 6-5 9.5 0s6.5 5 9.5 0" fill="none" stroke="#4d6bfe" stroke-width="2.6" stroke-linecap="round"/><circle cx="17.5" cy="8" r="1.6" fill="#4d6bfe"/>' },
  mm: { name: 'Max lab', svg: '<g stroke="#e8485f" stroke-width="2" stroke-linecap="round"><path d="M4 10v4M8 6v12M12 8v8M16 4v16M20 9v6"/></g>' },
  zh: { name: 'Zed lab', svg: '<path d="M5 5h14L6 19h13" fill="none" stroke="#1d1d1b" stroke-width="2.6" stroke-linejoin="round"/>' },
  km: { name: 'Moon lab', svg: '<circle cx="12" cy="12" r="9" fill="#1d1d1b"/><circle cx="15" cy="10" r="6.4" fill="#fff"/>' },
  qw: { name: 'Hex lab', svg: '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z" fill="#6c5ce7"/><path d="M12 7.5 16 9.8v4.4L12 16.5 8 14.2V9.8z" fill="#fff"/>' },
  xa: { name: 'Slash lab', svg: '<path d="M4 20 20 4M6 4l5 6M13 14l5 6" stroke="#1d1d1b" stroke-width="2.4" stroke-linecap="round"/>' },
  fx: { name: 'Flux lab', svg: '<path d="M12 4 21 19H3z" fill="none" stroke="#1d1d1b" stroke-width="2"/><path d="M12 10 16 17H8z" fill="#1d1d1b"/>' },
  ig: { name: 'Ink lab', svg: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#1d1d1b" stroke-width="1.6"/><path d="M7 12c2-4 8-4 10 0-2 4-8 4-10 0z" fill="#1d1d1b"/>' },
  sd: { name: 'Seed lab', svg: '<g fill="#2f80ed"><rect x="4" y="11" width="3" height="8" rx="1"/><rect x="9" y="6" width="3" height="13" rx="1"/><rect x="14" y="9" width="3" height="10" rx="1"/><rect x="19" y="4" width="2" height="15" rx="1" fill="#56ccf2"/></g>' },
  kl: { name: 'Kite lab', svg: '<path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="#22c39a" stroke-width="2.8" stroke-linecap="round"/><path d="M12 7a5 5 0 1 0 5 5" fill="none" stroke="#2d9cdb" stroke-width="2.4" stroke-linecap="round"/>' },
  el: { name: 'Echo lab', svg: '<g fill="#1d1d1b"><rect x="8" y="4" width="3" height="16" rx="1"/><rect x="13" y="4" width="3" height="16" rx="1"/></g>' },
  hp: { name: 'Happy lab', svg: '<circle cx="12" cy="12" r="9" fill="#ffcc4d"/><circle cx="9" cy="10" r="1.2"/><circle cx="15" cy="10" r="1.2"/><path d="M8 14c2 2.4 6 2.4 8 0" fill="none" stroke="#1d1d1b" stroke-width="1.6" stroke-linecap="round"/>' },
};

const T = (name, lab, price, disc, prov) => ({ name, lab, price, disc, prov });
export const MODELS = {
  text: {
    unit: '/M', units: 'per 1M tokens', items: [
      T('GLM 5.3', 'zh', '0.0066', 91, 47), T('GPT-6 Astra', 'oa', '0.04', 99, 45), T('Claude Opus 5.5', 'an', '0.08', 98, 37), T('Gemini 4 Neon', 'gg', '0.29', 90, 23),
      T('MiniMax M3', 'mm', '0.02', 93, 18), T('DeepSeek V4 Flash', 'ds', '0.01', 83, 32), T('Kimi K3.1 Pro', 'km', '0.072', 72, 37), T('Qwen4 35B A3B', 'qw', '0.021', 12, 12),
      T('Grok 4.3', 'xa', '0.23', 81, 14), T('GLM 5.2', 'zh', '0.0049', 99, 32), T('GPT-6.2 Sol', 'oa', '0.01', 99, 37), T('Claude Sonnet 5', 'an', '0.05', 98, 26),
      T('DeepSeek V4.1 Flash', 'ds', '0.002', 99, 46), T('Kimi K3', 'km', '0.0018', 99, 41), T('Qwen3.8 27B', 'qw', '0.043', 0, 29), T('Grok 4.7', 'xa', '0.25', 88, 20),
      T('GLM 5.3 Flash', 'zh', '0.0018', 98, 34), T('GPT-6.1 Sol', 'oa', '0.008', 99, 42), T('Claude Sonnet 5.5', 'an', '0.03', 99, 29), T('Gemini 4 Argon', 'gg', '0.15', 96, 19),
      T('MiniMax M3.1 Flash', 'mm', '0.015', 80, 15), T('DeepSeek V4 Pro', 'ds', '0.03', 95, 30), T('Kimi K2.6', 'km', '0.045', 93, 14), T('Qwen3.6 35B A3B', 'qw', '0.045', 63, 11),
    ],
  },
  image: {
    unit: '/image', units: 'per image', items: [
      T('Grok Imagine Image 2.0', 'xa', '0.02', 0, 5), T('Z Image Turbo', 'zh', '0.0047', 61, 9), T('Flux 2 Pro', 'fx', '0.01', 66, 4), T('Ideogram V4.5', 'ig', '0.13', 0, 3),
      T('Seedream 5', 'sd', '0.018', 40, 6), T('GPT Image 2', 'oa', '0.034', 32, 7), T('Imagen 5 Fast', 'gg', '0.012', 52, 5), T('Flux 2 Schnell', 'fx', '0.0021', 79, 11),
      T('Qwen Image Edit', 'qw', '0.009', 47, 6), T('Kolors 3', 'kl', '0.016', 21, 3),
    ],
  },
  video: {
    unit: '/s', units: 'per second', items: [
      T('Seedance 2.5', 'sd', '0.000022', 0, 12), T('Kling Video V3 Pro', 'kl', '0.000016', 0, 7), T('Grok Imagine Video V1.5', 'xa', '0.058', 0, 4), T('HappyHorse 1', 'hp', '0.064', 0, 3),
      T('Veo 4 Lite', 'gg', '0.041', 38, 5), T('Wan 3.1', 'qw', '0.012', 54, 9), T('Hailuo 03', 'mm', '0.019', 29, 6), T('Sora 3 Mini', 'oa', '0.07', 12, 3),
    ],
  },
  voice: {
    unit: '/M chars', units: 'per 1M characters', items: [
      T('Speech 2.8 HD', 'mm', '61.88', 0, 1), T('Qwen3 0.6B TTS', 'qw', '0.35', 0, 2), T('Echo Flash v3', 'el', '24.00', 41, 4), T('GPT-6 Voice Mini', 'oa', '9.80', 55, 5),
      T('Kokoro 2', 'hp', '0.21', 0, 8), T('Gemini 4 TTS', 'gg', '7.50', 44, 3), T('Speech 2.8 Turbo', 'mm', '18.40', 22, 2), T('Orpheus 3B', 'zh', '0.42', 0, 6),
    ],
  },
};

export const STATS = [
  { label: 'Active users', value: 48576, fmt: 'int' },
  { label: 'Tokens consumed', value: 2.1, fmt: 'T' },
  { label: 'Models', value: 700, fmt: 'plus' },
  { label: 'Providers', value: 351, fmt: 'int' },
];

export const HOME_FAQ = [
  ['How do SPORE tips work?', 'Creators can turn on SPORE tips in their studio on the publish page. A Tip button then shows on their agents: a tip is a SPORE transfer on Base from your wallet straight to theirs, which you approve in your wallet. Sporelink never holds it and takes nothing. Creators whose wallet holds SPORE get a $SPORE holder badge, read live from Base.'],
  ['What is SPORE?', 'SPORE is the Sporelink token on Base. Contract address: <code>0x3e39Be8AAFf44444ED9866e68ae9012cbd4dCCCC</code>. <a href="stats.html#spore">See its figures</a>. Any other address that claims to be SPORE is fake. Spore Points are separate: a score for creators with no cash value.'],
  ['What can I use today?', `<span data-public="Everything, on this website too. Chat, launch agents and run them through your own OpenRouter account (free models cost nothing); sign in with your wallet to publish them to the network, earn Spore Points and start or join a Grove; run other people’s agents; see who is online; download the Sporelink Gateway; and follow live model prices and Base figures.">Everything on this site works now. Chat with Claude, launch agents and run them, publish them to the network, run other people’s agents, earn Spore Points, start or join a Grove, and see who is online. Download the ${BRAND} Gateway and run your own AI router on your computer. Market prices and Base figures come from public sources, each with its time.</span>`],
  [`What is the ${BRAND} Gateway?`, `A small open-source program (one file, MIT licence) that runs an OpenAI- and Anthropic-compatible endpoint on your computer, port ${PORT}. It sends each request to the AI model market through OpenRouter with your own OpenRouter key, routed by price, speed, latency or privacy. Each agent or tool gets its own local key with a daily budget, and every request is logged on your machine. <a href="gateway.html">Download it</a>.`],
  ['What does the gateway cost?', `The program is free. Requests are paid from your own OpenRouter credit at the provider’s price; ${BRAND} adds nothing on top and never sees your key, your prompts or your bill.`],
  ['How is this different from using OpenRouter directly?', `The gateway runs on top of OpenRouter, so you get its whole market. What it adds is local: a separate key and daily budget for each agent, model allowlists, one routing rule per key, a private mode, a usage log on your disk, and one-command launchers for Claude Code and Codex.`],
  ['What is the agent network?', `People publish the agents they build here. Anyone with the page can run a published agent, and the answer comes from the runner’s own Claude, so creators never pay for other people’s runs. <a href="network.html">See who is online and what is published</a>.`],
  ['What are Spore Points?', `A score for creators: one point for every day each other person runs one of your agents. Points have no cash value and are not a token. <a href="points.html">See the leaderboard</a>.`],
  ['Who can publish and earn points?', `People this page is shared with as contributors. Everyone else can browse, chat and run published agents, but cannot save anything to the shared network.`],
  ['Where do the prices come from?', `From OpenRouter’s public models API, which lists every model with the prices its providers charge. We take the cheapest provider for each model and count how many providers serve it. The time of each snapshot is shown next to every figure.`],
  ['Why Base?', `${BRAND} is built on Base, the Ethereum layer 2 incubated by Coinbase, with low fees and fast blocks. The site tracks Base and USDC, the Circle dollar stablecoin on it, live from public RPC, and the gateway reads it too (<code>sporelink chain</code>, <code>sporelink usdc</code>). <a href="stats.html#chain">See the figures</a>.`],
  ['Do I need crypto or a wallet?', `No. A wallet is optional: on usesporelink.com, Connect wallet signs you in with one and shows its SPORE, USDC and ETH on Base. Signing in is a free message, never a transaction, and nothing here asks for a card or a payment. The gateway uses your OpenRouter account, which you top up with OpenRouter directly.`],
];

// tools with a tested setup for the gateway (OpenAI-compatible base: http://127.0.0.1:PORT/v1, Anthropic: http://127.0.0.1:PORT)
export const INTEGRATIONS = [
  { slug: 'claude-code', name: 'Claude Code', group: 'Coding agents', logo: 'claude-color', min: 2, desc: 'Anthropic’s coding agent in your terminal. Launch it through your gateway with one command, or point it at the gateway yourself.',
    cmd: 'sporelink claude', env: ['ANTHROPIC_BASE_URL=http://127.0.0.1:8377', 'ANTHROPIC_AUTH_TOKEN=sl-your-local-key', 'ANTHROPIC_API_KEY=""'], run: 'claude --model anthropic/claude-sonnet-5.5',
    note: 'Claude Code sends Anthropic Messages requests; the gateway forwards them to OpenRouter’s Anthropic-compatible endpoint. Pick any model with <code>--model</code>, written as an OpenRouter model ID.' },
  { slug: 'codex', name: 'OpenAI Codex CLI', group: 'Coding agents', logo: 'openai', min: 2, desc: 'OpenAI’s coding agent. Launch it through your gateway, or add the gateway as a Codex provider once.',
    cmd: 'sporelink codex -m openai/gpt-6.2-sol', cfg: { file: '~/.codex/config.toml', body: `model = "openai/gpt-6.2-sol"\nmodel_provider = "sporelink"\n\n[model_providers.sporelink]\nname = "Sporelink"\nbase_url = "http://127.0.0.1:8377/v1"\nenv_key = "SPORELINK_API_KEY"\nwire_api = "responses"` }, env: ['SPORELINK_API_KEY=sl-your-local-key'],
    note: 'Codex uses the Responses API; the gateway forwards <code>/v1/responses</code> as is.' },
  { slug: 'opencode', name: 'OpenCode', group: 'Coding agents', logo: null, min: 3, desc: 'The open-source coding agent. Add the gateway as an OpenAI-compatible provider in opencode.json.',
    cfg: { file: 'opencode.json', body: `{\n  "$schema": "https://opencode.ai/config.json",\n  "provider": {\n    "sporelink": {\n      "npm": "@ai-sdk/openai-compatible",\n      "name": "Sporelink Gateway",\n      "options": {\n        "baseURL": "http://127.0.0.1:8377/v1",\n        "apiKey": "{env:SPORELINK_API_KEY}"\n      },\n      "models": {\n        "deepseek/deepseek-v4.1-flash": {},\n        "z-ai/glm-5.3": {},\n        "moonshotai/kimi-k3.1-pro": {}\n      }\n    }\n  }\n}` }, env: ['SPORELINK_API_KEY=sl-your-local-key'], run: 'opencode',
    note: 'Choose the model in OpenCode with <code>/models</code>. Add any OpenRouter model ID to the <code>models</code> map.' },
  { slug: 'vercel-ai-sdk', name: 'Vercel AI SDK', group: 'Frameworks', logo: 'vercel', min: 3, desc: 'Call the gateway from generateText and streamText with the OpenAI-compatible provider.',
    cmd: 'npm i ai @ai-sdk/openai-compatible', cfg: { file: 'app.mjs', body: `import { createOpenAICompatible } from '@ai-sdk/openai-compatible';\nimport { generateText } from 'ai';\n\nconst sporelink = createOpenAICompatible({\n  name: 'sporelink',\n  baseURL: 'http://127.0.0.1:8377/v1',\n  apiKey: process.env.SPORELINK_API_KEY,\n});\n\nconst { text } = await generateText({\n  model: sporelink('deepseek/deepseek-v4.1-flash'),\n  prompt: 'Explain what a local AI gateway does, in one sentence.',\n});\nconsole.log(text);` }, run: 'node app.mjs' },
  { slug: 'langchain-python', name: 'LangChain (Python)', group: 'Frameworks', logo: 'langchain-color', min: 3, desc: 'Use ChatOpenAI with base_url pointed at the gateway. Works in chains, LCEL and LangGraph agents.',
    cmd: 'pip install langchain-openai', cfg: { file: 'chain.py', body: `import os\nfrom langchain_openai import ChatOpenAI\n\nllm = ChatOpenAI(\n    base_url="http://127.0.0.1:8377/v1",\n    api_key=os.environ["SPORELINK_API_KEY"],\n    model="z-ai/glm-5.3",\n)\nprint(llm.invoke("Hello from LangChain").content)` }, run: 'python chain.py' },
  { slug: 'curl', name: 'curl / raw HTTP', group: 'Raw HTTP', logo: null, min: 1, desc: 'Plain HTTP against the gateway, in OpenAI or Anthropic format. Good for scripts and debugging.',
    cfg: { file: 'terminal', body: `curl http://127.0.0.1:8377/v1/chat/completions \\\n  -H "Authorization: Bearer $SPORELINK_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"deepseek/deepseek-v4.1-flash","messages":[{"role":"user","content":"Hello"}]}'\n\n# Anthropic format\ncurl http://127.0.0.1:8377/v1/messages \\\n  -H "x-api-key: $SPORELINK_API_KEY" \\\n  -H "anthropic-version: 2023-06-01" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"anthropic/claude-haiku-5.5","max_tokens":200,"messages":[{"role":"user","content":"Hello"}]}'` } },
];
export const INT_GROUPS = [
  ['Coding agents', 'Claude Code, Codex and OpenCode, pointed at your own gateway. Keep your workflow, choose any model.'],
  ['Frameworks', 'Anything that speaks the OpenAI API can use the gateway: give it the base URL and a local key.'],
  ['Raw HTTP', 'The lowest level. Use it for scripts, debugging or a new integration.'],
];
