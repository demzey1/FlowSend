import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { NetworkId, AssetSymbol, ASSETS, NETWORKS, getAssetsForNetwork } from '@/types/web3';

// ERC20 ABI - minimal for balance queries
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
];

// SPL Token Program ID
const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');

interface UseTokenBalancesProps {
  address: string | null;
  network: NetworkId | null;
  walletType: 'metamask' | 'rabby' | 'phantom' | null;
}

interface TokenBalances {
  balances: Partial<Record<AssetSymbol, string>>;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useTokenBalances = ({ 
  address, 
  network, 
  walletType 
}: UseTokenBalancesProps): TokenBalances => {
  const [balances, setBalances] = useState<Partial<Record<AssetSymbol, string>>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEVMBalances = useCallback(async (
    userAddress: string, 
    networkId: NetworkId
  ): Promise<Partial<Record<AssetSymbol, string>>> => {
    const networkConfig = NETWORKS[networkId];
    if (!networkConfig.isEvm) return {};

    const provider = new ethers.JsonRpcProvider(networkConfig.rpcUrl);
    const results: Partial<Record<AssetSymbol, string>> = {};
    const assets = getAssetsForNetwork(networkId);

    const balancePromises = assets.map(async (assetSymbol) => {
      const asset = ASSETS[assetSymbol];
      
      try {
        if (asset.isNative) {
          // Fetch native token balance (ETH)
          const balance = await provider.getBalance(userAddress);
          results[assetSymbol] = ethers.formatEther(balance);
        } else {
          // Fetch ERC20 token balance
          const contractAddress = asset.contractAddresses[networkId];
          if (contractAddress) {
            const contract = new ethers.Contract(contractAddress, ERC20_ABI, provider);
            const balance = await contract.balanceOf(userAddress);
            results[assetSymbol] = ethers.formatUnits(balance, asset.decimals);
          }
        }
      } catch (err) {
        console.error(`Error fetching ${assetSymbol} balance:`, err);
        results[assetSymbol] = '0';
      }
    });

    await Promise.all(balancePromises);
    return results;
  }, []);

  const fetchSolanaBalances = useCallback(async (
    userAddress: string
  ): Promise<Partial<Record<AssetSymbol, string>>> => {
    const connection = new Connection(NETWORKS.solana.rpcUrl, 'confirmed');
    const results: Partial<Record<AssetSymbol, string>> = {};
    
    try {
      const publicKey = new PublicKey(userAddress);
      
      // Fetch SOL balance
      const solBalance = await connection.getBalance(publicKey);
      results.SOL = (solBalance / LAMPORTS_PER_SOL).toString();

      // Fetch SPL token balances (USDT, USDC on Solana)
      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
        publicKey,
        { programId: TOKEN_PROGRAM_ID }
      );

      // Map known token mints to our asset symbols
      const solanaAssets = getAssetsForNetwork('solana');
      
      for (const assetSymbol of solanaAssets) {
        if (assetSymbol === 'SOL') continue; // Already fetched
        
        const asset = ASSETS[assetSymbol];
        const mintAddress = asset.contractAddresses.solana;
        
        if (mintAddress) {
          const tokenAccount = tokenAccounts.value.find(
            (account) => account.account.data.parsed.info.mint === mintAddress
          );
          
          if (tokenAccount) {
            const tokenAmount = tokenAccount.account.data.parsed.info.tokenAmount;
            results[assetSymbol] = tokenAmount.uiAmountString || '0';
          } else {
            results[assetSymbol] = '0';
          }
        }
      }
    } catch (err) {
      console.error('Error fetching Solana balances:', err);
      results.SOL = '0';
    }

    return results;
  }, []);

  const fetchBalances = useCallback(async () => {
    if (!address || !network) {
      setBalances({});
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let newBalances: Partial<Record<AssetSymbol, string>>;

      if (network === 'solana') {
        newBalances = await fetchSolanaBalances(address);
      } else {
        newBalances = await fetchEVMBalances(address, network);
      }

      setBalances(newBalances);
    } catch (err) {
      console.error('Error fetching balances:', err);
      setError('Failed to fetch token balances');
    } finally {
      setIsLoading(false);
    }
  }, [address, network, fetchEVMBalances, fetchSolanaBalances]);

  // Fetch balances when wallet connects or network changes
  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  // Auto-refresh balances every 30 seconds
  useEffect(() => {
    if (!address || !network) return;

    const interval = setInterval(fetchBalances, 30000);
    return () => clearInterval(interval);
  }, [address, network, fetchBalances]);

  return {
    balances,
    isLoading,
    error,
    refetch: fetchBalances,
  };
};
