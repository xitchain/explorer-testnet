// The network one build of the explorer serves. VITE_XITCOIN_NETWORK selects
// it when the site is built: "testnet" (also when unset) or "mainnet". Any
// other value stops the build. Pages, wallet requests and signatures all read
// NETWORK, so one site never mixes the two networks.
export const NETWORKS = Object.freeze({
  testnet: Object.freeze({
    mode: 'testnet',
    route: 'xitcoin-testnet',
    name: 'Xitcoin Public Testnet',
    chainId: 'xitcoin-testnet-pq-1',
    evmChainId: 101090,
    rest: 'https://api-testnet.xitchain.com',
    rpc: 'https://rpc-testnet.xitchain.com',
    evmRpc: 'https://evm-rpc-testnet.xitchain.com',
    evmExplorer: 'https://evm-explorer-testnet.xitchain.com',
  }),
  mainnet: Object.freeze({
    mode: 'mainnet',
    route: 'xitchain',
    name: 'Xitchain',
    chainId: 'xitcoin',
    evmChainId: 101088,
    rest: 'https://api.xitchain.com',
    rpc: 'https://rpc.xitchain.com',
    evmRpc: 'https://evm-rpc.xitchain.com',
    evmExplorer: 'https://evm-explorer.xitchain.com',
  }),
});

export type XitcoinNetwork = (typeof NETWORKS)[keyof typeof NETWORKS];

export function selectNetwork(name?: string): XitcoinNetwork {
  const key = name || 'testnet';
  if (key !== 'testnet' && key !== 'mainnet')
    throw new Error('VITE_XITCOIN_NETWORK must be testnet or mainnet');
  return NETWORKS[key];
}

export const NETWORK = selectNetwork(import.meta.env?.VITE_XITCOIN_NETWORK);

export const isTestnet = NETWORK.mode === 'testnet';

export function isXitcoinChain(chainName?: string): boolean {
  return chainName === NETWORK.route;
}

// Parameters of wallet_addEthereumChain.
export function evmWalletParameters(network: XitcoinNetwork = NETWORK) {
  return {
    chainId: `0x${network.evmChainId.toString(16)}`,
    chainName: network.name,
    nativeCurrency: { name: 'Xitcoin', symbol: 'XTC', decimals: 18 },
    rpcUrls: [network.evmRpc],
    blockExplorerUrls: [network.evmExplorer],
  };
}

export function pageDescription(network: XitcoinNetwork): string {
  return `Official explorer and wallet interface for ${network.name}, Cosmos chain ID ${network.chainId} and EVM chain ID ${network.evmChainId}.`;
}
