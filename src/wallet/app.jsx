// Wallet sign-in with Privy, bundled by build.mjs into dist/assets/js/wallet/.
// static/js/wallet.js loads this only on usesporelink.com (and localhost), and only when it is
// needed: when someone presses Connect wallet, or when they signed in on an earlier visit.
// It renders nothing of its own: Privy draws its modal, and wallet.js draws the header button.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PrivyProvider, usePrivy, useLogin, useLogout, useWallets, useConnectWallet } from '@privy-io/react-auth';
import { defineChain, toHex } from 'viem';
import { mainnet, base, arbitrum, optimism } from 'viem/chains';

export const robinhoodChain = defineChain({
  id: 4663,
  name: 'Robinhood Chain',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.mainnet.chain.robinhood.com'] } },
  blockExplorers: { default: { name: 'Blockscout', url: 'https://robinhoodchain.blockscout.com' } },
});

const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

// Hands Privy's state and actions to wallet.js.
function Bridge({ api }) {
  const { ready, authenticated, user } = usePrivy();
  const { login } = useLogin({
    onError: (code) => api.emit({ type: 'error', code: String(code || '') }),
  });
  const { logout } = useLogout();
  const { wallets } = useWallets();
  const { connectWallet } = useConnectWallet();
  const list = useRef(wallets);
  list.current = wallets;
  useEffect(() => { api.login = login; api.logout = logout; }, [api, login, logout]);
  const address = (user && user.wallet && user.wallet.address) || null;
  // Sign a text message with the signed-in wallet (the Sporelink network's free sign-in message).
  // If the wallet is signed in but not connected in this tab, Privy asks to reconnect it first.
  useEffect(() => {
    api.sign = async (message) => {
      if (!address) throw Object.assign(new Error('Connect your wallet first.'), { user: true });
      const want = address.toLowerCase();
      const find = () => list.current.find((w) => w.address && w.address.toLowerCase() === want);
      let w = find();
      if (!w) {
        connectWallet({ suggestedAddress: address, walletChainType: 'ethereum-only' });
        for (let i = 0; i < 360 && !(w = find()); i++) await new Promise((r) => setTimeout(r, 500));
      }
      if (!w) throw Object.assign(new Error('Your wallet did not reconnect. Open it and try again.'), { user: true });
      const provider = await w.getEthereumProvider();
      try {
        return await provider.request({ method: 'personal_sign', params: [toHex(message), w.address] });
      } catch (e) {
        if (e && (e.code === 4001 || /reject|denied|cancel/i.test(String(e.message)))) throw Object.assign(new Error('Signing was cancelled.'), { cancel: true });
        throw Object.assign(new Error('The wallet did not sign the message. Please try again.'), { user: true });
      }
    };
  }, [api, address, connectWallet]);
  useEffect(() => { api.emit({ type: 'state', ready, authenticated, address }); }, [api, ready, authenticated, address]);
  return null;
}

function Root({ appId, logo, root, api }) {
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const on = () => setDark(isDark());
    document.addEventListener('sl-theme', on);
    return () => document.removeEventListener('sl-theme', on);
  }, []);
  return (
    <PrivyProvider
      appId={appId}
      config={{
        loginMethods: ['wallet'],
        appearance: {
          theme: dark ? '#132522' : '#eef8f5',
          accentColor: dark ? '#7fd6c2' : '#1f6158',
          logo,
          landingHeader: 'Connect your wallet',
          loginMessage: 'Sign in to Sporelink. Signing in is a free message, never a transaction.',
          showWalletLoginFirst: true,
          walletChainType: 'ethereum-only',
          walletList: ['detected_ethereum_wallets', 'metamask', 'coinbase_wallet', 'rainbow', 'okx_wallet', 'zerion', 'wallet_connect'],
        },
        defaultChain: robinhoodChain,
        supportedChains: [robinhoodChain, mainnet, base, arbitrum, optimism],
        embeddedWallets: { ethereum: { createOnLogin: 'off' } },
        legal: { termsAndConditionsUrl: root + 'terms.html', privacyPolicyUrl: root + 'privacy-policy.html' },
      }}
    >
      <Bridge api={api} />
    </PrivyProvider>
  );
}

// mount({ appId, logo, root, onChange }) -> { login(), logout(), sign(message) }, set once Privy is ready.
// root is the site's absolute base URL, for the terms and privacy links in the modal.
export function mount({ appId, logo, root, onChange }) {
  const el = document.createElement('div');
  el.setAttribute('data-privy-root', '');
  document.body.appendChild(el);
  const api = { login: null, logout: null, sign: null, emit: onChange };
  createRoot(el).render(<Root appId={appId} logo={logo} root={root} api={api} />);
  return api;
}
