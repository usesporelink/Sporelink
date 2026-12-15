"""Refresh data/chain.json from Robinhood Chain's public RPC (no key needed).

    python3 tools/fetch-chain.py

Reads the head block, gas, the last 120 blocks, one 50-block sample for each of
the last 24 hours, and every USDG Transfer event of the last hour. curl is used
so the environment's proxy settings apply.
"""
import datetime
import json
import pathlib
import subprocess
import time

RPC = 'https://rpc.mainnet.chain.robinhood.com'
USDG = '0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168'
SPORE = '0xe09b7b82015551f961ad2ea0100409d5e30de3ee'  # the Sporelink token
TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'


def call(batch):
    # retried here rather than by curl, so a retried response is never glued to a failed one
    for attempt in range(6):
        out = subprocess.run(['curl', '-sS', '-m', '60', '-X', 'POST', '-H', 'content-type: application/json',
                              '--data-binary', '@-', RPC], input=json.dumps(batch).encode(), capture_output=True).stdout
        try:
            res = json.loads(out)
            if isinstance(res, list) and all('result' in x or 'error' in x for x in res):
                return res
        except ValueError:
            pass
        time.sleep((5 if b'429' in out else 1.5) * (attempt + 1))  # back off harder when rate-limited
    raise RuntimeError(f'RPC did not answer cleanly: {out[:200]!r}')


def one(method, params):
    r = call([{'jsonrpc': '2.0', 'id': 1, 'method': method, 'params': params}])[0]
    if 'error' in r:
        raise RuntimeError(r['error'])
    return r['result']


def blocks(numbers):
    res = []
    for k in range(0, len(numbers), 100):
        chunk = numbers[k:k + 100]
        time.sleep(0.4)  # stay under the public RPC's rate limit
        res += [x['result'] for x in call([{'jsonrpc': '2.0', 'id': i, 'method': 'eth_getBlockByNumber', 'params': [hex(n), False]} for i, n in enumerate(chunk)])]
    return sorted([b for b in res if b], key=lambda b: int(b['number'], 16))


def ecall(data, to=USDG):
    return one('eth_call', [{'to': to, 'data': data}, 'latest'])


def dstr(h):
    b = bytes.fromhex(h[2:])
    n = int.from_bytes(b[32:64], 'big')
    return b[64:64 + n].decode()


ts = lambda b: int(b['timestamp'], 16)
head = int(one('eth_blockNumber', []), 16)
gas = int(one('eth_gasPrice', []), 16)
cid = int(one('eth_chainId', []), 16)

recent = blocks([head - i for i in range(120)])
t_now = ts(recent[-1])
far = one('eth_getBlockByNumber', [hex(head - 200000), False])
avg = (t_now - ts(far)) / 200000
txs = [len(b['transactions']) for b in recent]
span = t_now - ts(recent[0])
user_tx = sum(max(0, t - 1) for t in txs)  # each block carries one system transaction

# one 50-block sample per hour for the last 24 hours
per_hour = round(3600 / avg)
hours = []
for h in range(24, 0, -1):
    start = head - h * per_hour
    bs = blocks(list(range(start, start + 50)))
    u = sum(max(0, len(b['transactions']) - 1) for b in bs)
    sp = max(ts(bs[-1]) - ts(bs[0]), 1)
    hours.append({'t': ts(bs[0]), 'tx': round(u / len(bs), 2), 'tps': round(u / sp, 2), 'gas': round(sum(int(b['gasUsed'], 16) for b in bs) / len(bs))})

usdg = {'address': USDG, 'symbol': dstr(ecall('0x95d89b41')), 'name': dstr(ecall('0x06fdde03')), 'decimals': int(ecall('0x313ce567'), 16)}
usdg['totalSupply'] = int(ecall('0x18160ddd'), 16) / 10 ** usdg['decimals']

# SPORE, the Sporelink token: name, symbol, decimals and total supply, read from its contract
spore = {'address': SPORE, 'symbol': dstr(ecall('0x95d89b41', SPORE)), 'name': dstr(ecall('0x06fdde03', SPORE)), 'decimals': int(ecall('0x313ce567', SPORE), 16)}
spore['totalSupply'] = int(ecall('0x18160ddd', SPORE), 16) / 10 ** spore['decimals']

# every USDG transfer in the last hour, in 5-minute buckets (the RPC caps one query at 10,000 logs)
win = round(300 / avg)
buckets, senders, receivers, biggest = [], set(), set(), 0
for k in range(12, 0, -1):
    a, b = head - k * win + 1, head - (k - 1) * win
    logs = one('eth_getLogs', [{'fromBlock': hex(a), 'toBlock': hex(b), 'address': USDG, 'topics': [TRANSFER]}])
    vol = 0
    for lg in logs:
        v = int(lg['data'], 16) / 10 ** usdg['decimals']
        vol += v
        biggest = max(biggest, v)
        senders.add(lg['topics'][1])
        receivers.add(lg['topics'][2])
    buckets.append({'n': len(logs), 'vol': round(vol, 2)})
usdg['hour'] = {'transfers': sum(x['n'] for x in buckets), 'volume': round(sum(x['vol'] for x in buckets), 2),
                'senders': len(senders), 'receivers': len(receivers), 'largest': round(biggest, 2), 'buckets': buckets}

genesis = one('eth_getBlockByNumber', ['0x1', False])
snap = {
    'source': 'Robinhood Chain public RPC (rpc.mainnet.chain.robinhood.com)',
    'fetched': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
    'chainId': cid, 'block': head, 'blockTime': t_now, 'gasPriceWei': gas,
    'baseFeeWei': int(recent[-1].get('baseFeePerGas', '0x0'), 16), 'avgBlockSec': round(avg, 4),
    'recentBlocks': len(recent), 'recentTx': sum(txs), 'recentSpanSec': span, 'userTx': user_tx,
    'tps': round(user_tx / max(span, 1), 2), 'genesisTime': ts(genesis) if genesis else None,
    'hours': hours, 'usdg': usdg, 'spore': spore,
    'recent': [{'n': int(b['number'], 16), 't': ts(b), 'tx': len(b['transactions']), 'gas': int(b['gasUsed'], 16)} for b in recent[-60:]],
}
path = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'chain.json'
path.write_text(json.dumps(snap, separators=(',', ':')))
print({k: v for k, v in snap.items() if k not in ('recent', 'hours')})
