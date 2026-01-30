import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { WalletState, NetworkId, NETWORKS } from '@/types/web3';

interface WalletContextType {
  wallet: WalletState;
  connectMetaMask: () => Promise<void>;
  connectPhantom: () => Promise<void>;
  disconnect: () => void;
  switchNetwork: (networkId: NetworkId) => Promise<void>;
  getBalance: (asset?: string) => Promise<string>;
}

const initialWalletState: WalletState = {
  isConnected: false,
  address: null,
  network: null,
  walletType: null,
  balance: '0',
  isConnecting: false,
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [wallet, setWallet] = useState<WalletState>(initialWalletState);

  // Detect network from chainId
  const getNetworkFromChainId = (chainId: number): NetworkId | null => {
    if (chainId === 1) return 'ethereum';
    return null;
  };

  // Connect MetaMask/Rabby (EVM wallets)
  const connectMetaMask = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('Please install MetaMask or Rabby wallet');
    }

    setWallet(prev => ({ ...prev, isConnecting: true }));

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      const balance = await provider.getBalance(accounts[0]);
      
      const networkId = getNetworkFromChainId(Number(network.chainId));
      
      // Detect wallet type (Rabby sets isRabby)
      const walletType = (window.ethereum as any).isRabby ? 'rabby' : 'metamask';

      setWallet({
        isConnected: true,
        address: accounts[0],
        network: networkId,
        walletType,
        balance: ethers.formatEther(balance),
        isConnecting: false,
      });
    } catch (error) {
      setWallet(prev => ({ ...prev, isConnecting: false }));
      throw error;
    }
  }, []);

  // Connect Phantom (Solana)
  const connectPhantom = useCallback(async () => {
    if (typeof window === 'undefined') {
      throw new Error('Window is undefined');
    }

    const phantom = (window as any).phantom?.solana;
    
    if (!phantom?.isPhantom) {
      throw new Error('Please install Phantom wallet');
    }

    setWallet(prev => ({ ...prev, isConnecting: true }));

    try {
      const response = await phantom.connect();
      const address = response.publicKey.toString();
      
      // Get SOL balance
      // Note: In production, you'd use @solana/web3.js Connection
      const balance = '0'; // Placeholder - will implement with Solana connection

      setWallet({
        isConnected: true,
        address,
        network: 'solana',
        walletType: 'phantom',
        balance,
        isConnecting: false,
      });
    } catch (error) {
      setWallet(prev => ({ ...prev, isConnecting: false }));
      throw error;
    }
  }, []);

  // Disconnect wallet
  const disconnect = useCallback(() => {
    // Disconnect Phantom if connected
    if (wallet.walletType === 'phantom') {
      const phantom = (window as any).phantom?.solana;
      phantom?.disconnect();
    }

    setWallet(initialWalletState);
  }, [wallet.walletType]);

  // Switch EVM network
  const switchNetwork = useCallback(async (networkId: NetworkId) => {
    if (!window.ethereum) {
      throw new Error('No wallet connected');
    }

    const network = NETWORKS[networkId];
    
    if (!network.isEvm) {
      throw new Error('Cannot switch to non-EVM network with EVM wallet');
    }

    const chainIdHex = `0x${network.chainId.toString(16)}`;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }],
      });
      
      setWallet(prev => ({ ...prev, network: networkId }));
    } catch (error: any) {
      // If chain not added, add it
      if (error.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: chainIdHex,
            chainName: network.name,
            rpcUrls: [network.rpcUrl],
            blockExplorerUrls: [network.explorerUrl],
          }],
        });
        setWallet(prev => ({ ...prev, network: networkId }));
      } else {
        throw error;
      }
    }
  }, []);

  // Get balance for specific asset
  const getBalance = useCallback(async (asset?: string): Promise<string> => {
    if (!wallet.isConnected || !wallet.address) {
      return '0';
    }

    // For native assets, return cached balance
    if (!asset) {
      return wallet.balance;
    }

    // For ERC20/SPL tokens, query balance
    // This would be expanded with actual token balance queries
    return '0';
  }, [wallet]);

  // Listen for account/network changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setWallet(prev => ({ ...prev, address: accounts[0] }));
      }
    };

    const handleChainChanged = (chainId: string) => {
      const networkId = getNetworkFromChainId(parseInt(chainId, 16));
      setWallet(prev => ({ ...prev, network: networkId }));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, [disconnect]);

  return (
    <WalletContext.Provider
      value={{
        wallet,
        connectMetaMask,
        connectPhantom,
        disconnect,
        switchNetwork,
        getBalance,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

// Type declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      isRabby?: boolean;
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}
