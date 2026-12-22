# Notices

## Code

The code in this repository is released under the [MIT License](LICENSE).

## Sporelink brand

The Sporelink name, the mushroom mark, the mascot and the illustrations are the project's brand. You may use them to refer to Sporelink, as described on the site's Brand page. Please do not use them to name or decorate your own product or service, or in a way that suggests Sporelink endorses it.

## Fonts

Served from `static/fonts/`, each under the SIL Open Font License 1.1:

- Geist, Geist Mono and Geist Pixel, Copyright (c) 2023 Vercel, in collaboration with basement.studio: [`static/fonts/OFL-Geist.txt`](static/fonts/OFL-Geist.txt)
- Instrument Sans, Copyright 2022 The Instrument Sans Project Authors: [`static/fonts/OFL-InstrumentSans.txt`](static/fonts/OFL-InstrumentSans.txt)

## Lab and provider logos

The logos in `static/logos/` come from [lobe-icons](https://github.com/lobehub/lobe-icons) (`@lobehub/icons-static-svg`), MIT License, Copyright (c) LobeHub. Each logo is a trademark of its owner. The site shows a logo only to identify that company's models or inference service in real market data; no endorsement is implied. See [`static/logos/NOTICE.txt`](static/logos/NOTICE.txt).

## Wallet sign-in

The build bundles the wallet sign-in (`src/wallet/app.jsx`) into `dist/assets/js/wallet/`. That bundle is not stored in this repository; `npm install` fetches its packages. It includes Privy's React SDK (`@privy-io/react-auth`, Apache License 2.0), React (MIT), viem (MIT), the WalletConnect and Reown SDKs (WalletConnect Community License) and their dependencies. The build writes the name, version and licence text of every package in the bundle to `dist/assets/js/wallet/LICENSES.txt`, which is served with the site.

## Data

- Model prices, providers, context windows and uptime: the public [OpenRouter API](https://openrouter.ai/docs), read by `tools/fetch-models.mjs`.
- Base blocks, gas, transactions and USDC supply: the public Base RPC (`mainnet.base.org`). USDC transfers: the public node `base-rpc.publicnode.com`. Both read by `tools/fetch-chain.py`.

Each figure is shown with the time it was read.

## Third parties

Sporelink is independent. It is not affiliated with or endorsed by Anthropic, OpenRouter, Base, Coinbase, Circle, Privy, or any AI lab or provider named or shown on the site.
