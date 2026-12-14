// Print the live/stats database document from the current snapshots in data/.
//   node tools/fetch-models.mjs && python3 tools/fetch-chain.py && node tools/live-doc.mjs
// The site reads this document and updates the figures marked data-live, so fresh numbers
// reach every page without a new version of the site.
import { MARKET, CH } from '../src/real.mjs';

const H = CH.usdg.hour;
const doc = {
  at: new Date().toISOString(),
  marketAt: MARKET.fetched,
  chainAt: CH.fetched,
  market: { models: MARKET.models, providers: MARKET.providers, labs: MARKET.labs, open: MARKET.open, medianOut: MARKET.medianOut, listed: MARKET.listed },
  chain: { block: CH.block, blockSec: CH.blockSec, gwei: CH.gwei, tps: CH.tps, id: CH.id },
  usdg: { supply: CH.usdg.totalSupply, transfers: H.transfers, volume: H.volume, senders: H.senders, receivers: H.receivers, largest: H.largest },
};
console.log(JSON.stringify(doc));
