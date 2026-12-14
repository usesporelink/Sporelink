// Brand logos for AI labs and inference providers.
// The SVG files in static/logos/ come from lobe-icons (@lobehub/icons-static-svg, MIT licence),
// copied in by tools/vendor-logos.mjs. Each logo is a trademark of its owner and is shown only
// to identify that company's models or service. A lab or provider without a logo here keeps
// its monogram badge.
import { existsSync } from 'node:fs';

// OpenRouter author slug -> logo file (without .svg)
export const LAB_LOGO = {
  openai: 'openai', anthropic: 'claude-color', google: 'google-color', qwen: 'qwen-color',
  'z-ai': 'zai', mistralai: 'mistral-color', deepseek: 'deepseek-color', meta: 'meta-color',
  'meta-llama': 'meta-color', inclusionai: 'ling-color', 'aion-labs': 'aionlabs-color', 'x-ai': 'xai',
  minimax: 'minimax-color', amazon: 'nova-color', tencent: 'hunyuan-color', moonshotai: 'kimi-color',
  nvidia: 'nvidia-color', cohere: 'cohere-color', perplexity: 'perplexity-color', xiaomi: 'xiaomimimo',
  sakana: 'sakana-color', upstage: 'upstage-color', 'bytedance-seed': 'bytedance-color',
  bytedance: 'bytedance-color', stepfun: 'stepfun-color', baidu: 'baidu-color', liquid: 'liquid',
  perceptron: 'perceptron', rekaai: 'reka', relace: 'relace', morph: 'morph-color',
  reflection: 'reflection-color', fireworks: 'fireworks-color', 'ibm-granite': 'ibm',
  nousresearch: 'nousresearch', microsoft: 'microsoft-color',
  openrouter: 'openrouter', 'arcee-ai': 'arcee-color', ai21: 'ai21', allenai: 'ai2-color',
  inflection: 'inflection', 'inception': 'inception',
};

// OpenRouter provider name -> logo file
export const PROV_LOGO = {
  DeepInfra: 'deepinfra-color', OpenAI: 'openai', Azure: 'azure-color', Google: 'vertexai-color',
  'Google AI Studio': 'aistudio', 'Amazon Bedrock': 'bedrock-color', Alibaba: 'alibabacloud-color',
  Parasail: 'parasail', Fireworks: 'fireworks-color', SiliconFlow: 'siliconcloud-color', BaseTen: 'baseten',
  Together: 'together-color', xAI: 'xai', Wafer: 'wafer', Nebius: 'nebius', Anthropic: 'claude-color',
  'Z.AI': 'zai', Relace: 'relace', Mistral: 'mistral-color', DigitalOcean: 'digitalocean',
  Featherless: 'featherless-color', Baidu: 'baidu-color', Crusoe: 'crusoe-color', Reka: 'reka',
  Cohere: 'cohere-color', StreamLake: 'streamlake-color', Chutes: 'chutes', Cloudflare: 'cloudflare-color',
  Morph: 'morph-color', Venice: 'venice-color', NextBit: 'nextbit-color', Meta: 'meta-color',
  'Io Net': 'ionet', 'Moonshot AI': 'kimi-color', AionLabs: 'aionlabs-color', Groq: 'groq',
  Friendli: 'friendli', Tencent: 'tencent-color', Perplexity: 'perplexity-color', Inceptron: 'inceptron-color',
  'Sakana AI': 'sakana-color', Minimax: 'minimax-color', StepFun: 'stepfun-color', Upstage: 'upstage-color',
  SambaNova: 'sambanova-color', Xiaomi: 'xiaomimimo', Seed: 'bytedance-color', Liquid: 'liquid',
  DeepSeek: 'deepseek-color', Perceptron: 'perceptron', Cerebras: 'cerebras-color', Decart: 'decart-color',
  'Ant Digital': 'antgroup-color', Novita: 'novita-color', Hyperbolic: 'hyperbolic-color', Lambda: 'lambda',
};

const DIR = new URL('../static/logos/', import.meta.url);
const have = (f) => f && existsSync(new URL(`${f}.svg`, DIR));
export const labLogo = (slug) => (have(LAB_LOGO[slug]) ? LAB_LOGO[slug] : null);
export const provLogo = (name) => (have(PROV_LOGO[name]) ? PROV_LOGO[name] : null);
// tools and services named on the integration pages
export const TOOL_LOGO = { 'claude-code': 'claudecode-color', codex: 'codex-color', opencode: 'opencode', 'vercel-ai-sdk': 'vercel', 'langchain-python': 'langchain-color', openrouter: 'openrouter' };
export const toolLogo = (slug) => (have(TOOL_LOGO[slug]) ? TOOL_LOGO[slug] : null);
export const ALL_LOGOS = [...new Set([...Object.values(LAB_LOGO), ...Object.values(PROV_LOGO), ...Object.values(TOOL_LOGO)])];
