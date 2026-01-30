// ============================================================================
// NETWORK TYPES - ETHEREUM AND SOLANA ONLY
// ============================================================================

export type NetworkId = 'ethereum' | 'solana';

export interface NetworkConfig {
  id: NetworkId;
  name: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl: string;
  icon: string;
  isEvm: boolean;
}

export const NETWORKS: Record<NetworkId, NetworkConfig> = {
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum',
    chainId: 1,
    rpcUrl: 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg',
    isEvm: true,
  },
  solana: {
    id: 'solana',
    name: 'Solana',
    chainId: 0, // Solana doesn't use EVM chainId
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://solscan.io',
    icon: 'https://cryptologos.cc/logos/solana-sol-logo.svg',
    isEvm: false,
  },
};

// ============================================================================
// ASSET TYPES
// ============================================================================

export type AssetSymbol = 'ETH' | 'SOL' | 'USDT' | 'USDC';

export interface Asset {
  symbol: AssetSymbol;
  name: string;
  icon: string;
  isNative: boolean;
  decimals: number;
  contractAddresses: Partial<Record<NetworkId, string>>;
}

export const ASSETS: Record<AssetSymbol, Asset> = {
  ETH: {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: '⟠',
    isNative: true,
    decimals: 18,
    contractAddresses: {
      ethereum: '0x0000000000000000000000000000000000000000', // Native
    },
  },
  SOL: {
    symbol: 'SOL',
    name: 'Solana',
    icon: '◎',
    isNative: true,
    decimals: 9,
    contractAddresses: {
      solana: 'So11111111111111111111111111111111111111112', // Wrapped SOL
    },
  },
  USDT: {
    symbol: 'USDT',
    name: 'Tether USD',
    icon: '₮',
    isNative: false,
    decimals: 6,
    contractAddresses: {
      ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      solana: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    },
  },
  USDC: {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: '$',
    isNative: false,
    decimals: 6,
    contractAddresses: {
      ethereum: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      solana: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    },
  },
};

// Get assets available on a specific network
export const getAssetsForNetwork = (networkId: NetworkId): AssetSymbol[] => {
  return Object.entries(ASSETS)
    .filter(([_, asset]) => asset.contractAddresses[networkId])
    .map(([symbol]) => symbol as AssetSymbol);
};

// ============================================================================
// WALLET TYPES
// ============================================================================

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  network: NetworkId | null;
  walletType: 'metamask' | 'rabby' | 'phantom' | null;
  balance: string;
  isConnecting: boolean;
}

// ============================================================================
// SEND FORM TYPES
// ============================================================================

export interface Recipient {
  id: string;
  address: string;
  amount: string;
  destinationNetwork: NetworkId;
  isValid: boolean;
  error?: string;
  validationError?: string;
}

export interface SendFormState {
  sourceNetwork: NetworkId;
  asset: AssetSymbol;
  recipients: Recipient[];
}

// ============================================================================
// TRANSACTION TYPES
// ============================================================================

export type TransactionStatus = 
  | 'idle'
  | 'preparing'
  | 'awaiting-approval'
  | 'processing'
  | 'distributing'
  | 'complete'
  | 'failed';

export interface TransactionState {
  status: TransactionStatus;
  hash?: string;
  txHash?: string;
  recipientTxHashes?: Record<string, string>;
  error?: string;
  startedAt?: number;
  completedAt?: number;
}

// ============================================================================
// ROUTE & FEE TYPES
// ============================================================================

export interface FeeBreakdown {
  processingFee: string;
  networkFee: string;
  total: string;
  estimatedTime: string;
}

export interface RouteStep {
  type: 'process' | 'transfer' | 'bridge';
  description: string;
  network: NetworkId;
}

export interface RouteQuote {
  estimatedOutput: string;
  feeBreakdown: FeeBreakdown;
  route: RouteStep[];
  expiresAt: number;
}
