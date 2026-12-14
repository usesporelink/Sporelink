// Wallet sign-in with Privy, bundled by build.mjs into dist/assets/js/wallet/.
// static/js/wallet.js loads this only on usesporelink.com (and localhost), and only when it is
// needed: when someone presses Connect wallet, or when they signed in on an earlier visit.
// It renders nothing of its own: Privy draws its modal, and wallet.js draws the header button.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PrivyProvider, usePrivy, useLogin, useLogout } from '@privy-io/react-auth';
import { defineChain } from 'viem';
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
  useEffect(() => { api.login = login; api.logout = logout; }, [api, login, logout]);
  const address = (user && user.wallet && user.wallet.address) || null;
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

// mount({ appId, logo, root, onChange }) -> { login(), logout() }, set once Privy is ready.
// root is the site's absolute base URL, for the terms and privacy links in the modal.
export function mount({ appId, logo, root, onChange }) {
  const el = document.createElement('div');
  el.setAttribute('data-privy-root', '');
  document.body.appendChild(el);
  const api = { login: null, logout: null, emit: onChange };
  createRoot(el).render(<Root appId={appId} logo={logo} root={root} api={api} />);
  return api;
}
