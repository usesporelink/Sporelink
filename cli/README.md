# Sporelink Gateway

Your own AI router. One local endpoint, OpenAI- and Anthropic-compatible, for every model on the market.
Requests go to OpenRouter with **your own OpenRouter key**, routed by the rule you pick. Each agent or tool
gets its own local key with its own daily budget, and every request is logged on your machine.

Needs Node.js 18 or newer. No dependencies. Source, tests and issues: https://github.com/usesporelink/gateway

## Install

```
npm install -g ./sporelink-gateway
```

That gives you the `sporelink` command. npm links to the folder instead of copying it, so move the folder
somewhere permanent first (for example your home folder). Or skip the install and run `node sporelink-gateway/sporelink.mjs` instead.

## Start

```
sporelink login            # paste your OpenRouter key (https://openrouter.ai/settings/keys)
sporelink start            # http://127.0.0.1:8377, Ctrl+C to stop
sporelink start --detach   # or run it in the background; stop with: sporelink stop
```

OpenAI base URL: `http://127.0.0.1:8377/v1` · Anthropic base URL: `http://127.0.0.1:8377`

## Keys, routing and budgets

```
sporelink keys add my-agent --budget 2 --route price
sporelink keys add private-bot --private          # only providers that keep no data
sporelink keys add reviewer --models anthropic/claude-sonnet-5.5,openai/gpt-6.2-sol
sporelink usage --days 7
```

Routes: `balanced` (OpenRouter's default), `price`, `speed`, `latency`. `--private` asks for providers that
do not collect data and keep zero retention.

## Coding tools

```
sporelink claude           # Claude Code through the gateway
sporelink codex            # OpenAI Codex CLI through the gateway
```

## Base

```
sporelink chain            # live Base block, block time, gas and transaction rate
sporelink usdc 0x...       # USDC balance of an address on Base
```

Run `sporelink help` for every command. Config and the usage log live in `~/.sporelink`
(override with `SPORELINK_HOME`). Your OpenRouter credit pays for every request.

MIT License.
