import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '@/contexts/WalletContext';
import { WalletConnectModal } from './WalletConnectModal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { NETWORKS } from '@/types/web3';

export const WalletButton: React.FC = () => {
  const { wallet, disconnect, switchNetwork } = useWallet();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!wallet.isConnected) {
    return (
      <>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="btn-premium"
          disabled={wallet.isConnecting}
        >
          {wallet.isConnecting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent"
            />
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 [...]\n              </svg>
              Connect Wallet
            </>
          )}
        </Button>

        <WalletConnectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </>
    );
  }

  const currentNetwork = wallet.network ? NETWORKS[wallet.network] : null;

  const renderIcon = (network:any, size:string = 'h-5 w-5') => {
    if (!network) return null;
    if (typeof network.icon === 'string' && network.icon.startsWith('http')) {
      return <img src={network.icon} alt={`${network.name} logo`} className={`${size} object-contain`} />;
    }
    return <span className="text-base">{network.icon}</span>;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="gap-2 border-border/50 bg-secondary/50 hover:bg-secondary"
        >
          {/* Network Icon */}
          {currentNetwork && (
            <span className="text-base">{renderIcon(currentNetwork, 'h-5 w-5')}</span>
          )}
          
          {/* Address */}
          <span className="font-mono text-sm">
            {wallet.address && formatAddress(wallet.address)}
          </span>

          {/* Balance */}
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
            {parseFloat(wallet.balance).toFixed(4)} {currentNetwork?.id === 'solana' ? 'SOL' : 'ETH'}
          </span>

          <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 glass-card border-border/50">
        {/* Wallet Info */}
        <div className="p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <span className="text-sm">{renderIcon(currentNetwork, 'h-5 w-5')}</span>
            </div>
            <div>
              <p className="text-sm font-medium">
                {wallet.walletType === 'metamask' ? 'MetaMask' : 
                 wallet.walletType === 'rabby' ? 'Rabby' : 'Phantom'}
              </p>
              <p className="text-xs text-muted-foreground">
                {currentNetwork?.name}
              </p>
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* Switch Network (for EVM wallets) */}
        {wallet.walletType !== 'phantom' && (
          <>
            <div className="px-2 py-1.5">
              <p className="text-xs font-medium text-muted-foreground">Switch Network</p>
            </div>
            {['ethereum'].map((networkId) => {
              const network = NETWORKS[networkId as keyof typeof NETWORKS];
              return (
                <DropdownMenuItem
                  key={networkId}
                  onClick={() => switchNetwork(networkId as 'ethereum')}
                  className="cursor-pointer"
                >
                  <span className="mr-2">{renderIcon(network, 'h-4 w-4')}</span>
                  {network.name}
                  {wallet.network === networkId && (
                    <svg className="ml-auto h-4 w-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator />
          </>
        )}

        {/* Copy Address */}
        <DropdownMenuItem
          onClick={() => {
            if (wallet.address) {
              navigator.clipboard.writeText(wallet.address);
            }
          }}
          className="cursor-pointer"
        >
          <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 00[...]" />
          </svg>
          Copy Address
        </DropdownMenuItem>

        {/* View on Explorer */}
        <DropdownMenuItem
          onClick={() => {
            if (wallet.address && currentNetwork) {
              window.open(
                `${currentNetwork.explorerUrl}/address/${wallet.address}`,
                '_blank'
              );
            }
          }}
          className="cursor-pointer"
        >
          <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          View on Explorer
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Disconnect */}
        <DropdownMenuItem
          onClick={disconnect}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};