import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useWallet } from '@/contexts/WalletContext';
import { useToast } from '@/hooks/use-toast';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface WalletOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  networks: string[];
  connect: () => Promise<void>;
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { connectMetaMask, connectPhantom, wallet } = useWallet();
  const { toast } = useToast();

  const handleConnect = async (connect: () => Promise<void>, walletName: string) => {
    try {
      await connect();
      toast({
        title: 'Wallet Connected',
        description: `Successfully connected to ${walletName}`,
      });
      onClose();
    } catch (error: any) {
      toast({
        title: 'Connection Failed',
        description: error.message || 'Failed to connect wallet',
        variant: 'destructive',
      });
    }
  };

  const walletOptions: WalletOption[] = [
    {
      id: 'metamask',
      name: 'MetaMask',
      description: 'Connect using MetaMask browser extension',
      icon: (
        <svg viewBox="0 0 40 40" className="h-10 w-10">
          <path fill="#E17726" d="M37.4 2L22.3 13.4l2.8-6.6z"/>
          <path fill="#E27625" d="M2.6 2l14.9 11.5-2.6-6.7zm29.3 25.4l-4 6.1 8.5 2.3 2.5-8.3zm-31.3.1l2.4 8.3 8.5-2.3-4-6.1z"/>
          <path fill="#E27625" d="M11.2 17.3l-2.4 3.6 8.4.4-.3-9zm17.6 0l-5.8-5.1-.2 9.1 8.4-.4zm-17.3 16l5-2.5-4.4-3.4zm11.8-2.5l5.1 2.5-.7-5.9z"/>
          <path fill="#D5BFB2" d="M28.4 33.3l-5.1-2.5.4 3.3v1.4zm-16.8 0l4.7 2.2v-1.4l.4-3.3z"/>
          <path fill="#233447" d="M16.4 25l-4.2-1.2 3-1.4zm7.2 0l1.2-2.6 3 1.4z"/>
          <path fill="#CC6228" d="M11.6 33.3l.7-6.1-4.7.1zm16.1-6.1l.7 6.1 4-6zm3.9-6.3l-8.4.4.8 4.3 1.2-2.6 3 1.4zm-19.4 3.5l3-1.4 1.2 2.6.8-4.3-8.4-.4z"/>
          <path fill="#E27525" d="M8.2 20.9l3.5 6.8-.1-3.4zm19.9 3.4l-.1 3.4 3.5-6.8zm-11.5-3l-.8 4.3 1 5-2-3.8zm6.8 0l-1.7 1.5.2 4 1-5z"/>
          <path fill="#F5841F" d="M23.6 25l-1 5 .7.5 4.4-3.4.1-3.4zm-11.4-1.3l.1 3.4 4.4 3.4.7-.5-1-5z"/>
          <path fill="#C0AC9D" d="M23.7 35.5v-1.4l-.4-.3h-6.6l-.4.3v1.4l-4.7-2.2 1.6 1.4 3.3 2.3h6.8l3.3-2.3 1.6-1.4z"/>
          <path fill="#161616" d="M23.3 30.8l-.7-.5h-4.2l-.7.5-.4 3.3.4-.3h6.6l.4.3z"/>
          <path fill="#763E1A" d="M38.2 14l1.3-6.3L37.4 2l-14 10.4 5.4 4.6 7.6 2.2 1.7-2-0.7-.5 1.2-1.1-.9-.7 1.2-.9zm-37.8-6.3L1.7 14l-.7.5 1.2.9-.9.7 1.2 1.1-.7.5 1.7 2 7.6-2.2 5.4-4.6L2.6 2z"/>
          <path fill="#F5841F" d="M36.4 19.2l-7.6-2.2 2.3 3.5-3.5 6.8 4.6-.1h6.9zm-25.2-2.2l-7.6 2.2-2.5 8.1h6.9l4.6.1-3.5-6.8zm10.3 4l0.5-8.5 2.2-6h-9.6l2.2 6 0.5 8.5.2 3.9v4h4.2l.1-4z"/>
        </svg>
      ),
      networks: ['Ethereum'],
      connect: connectMetaMask,
    },
    {
      id: 'rabby',
      name: 'Rabby',
      description: 'The game-changing wallet for Ethereum',
      icon: (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
          <span className="text-xl font-bold text-white">R</span>
        </div>
      ),
      networks: ['Ethereum'],
      connect: connectMetaMask, // Rabby is detected via window.ethereum.isRabby
    },
    {
      id: 'phantom',
      name: 'Phantom',
      description: 'The friendly crypto wallet for Solana',
      icon: (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-purple-900">
          <span className="text-xl">👻</span>
        </div>
      ),
      networks: ['Solana'],
      connect: connectPhantom,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-card max-w-md border-border/50 bg-card/95 p-0">
        <DialogHeader className="border-b border-border/50 p-6">
          <DialogTitle className="text-xl font-semibold">Connect Wallet</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Select a wallet to connect. Your keys, your crypto.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6">
          {/* Trust Badge */}
          <div className="mb-6 flex items-center justify-center">
            <div className="trust-badge">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.59[...]" />
              </svg>
              <span>Fully Non-Custodial</span>
            </div>
          </div>

          {/* Wallet Options */}
          <div className="space-y-3">
            <AnimatePresence>
              {walletOptions.map((walletOption, index) => (
                <motion.button
                  key={walletOption.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleConnect(walletOption.connect, walletOption.name)}
                  disabled={wallet.isConnecting}
                  className="group flex w-full items-center gap-4 rounded-xl border border-border/50 bg-secondary/30 p-4 text-left transition-all duration-200 hover:border-primary/50 hover:bg-sec[...]"
                >
                  <div className="flex-shrink-0">{walletOption.icon}</div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{walletOption.name}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {walletOption.description}
                    </p>
                    <div className="mt-2 flex gap-1.5">
                      {walletOption.networks.map(network => (
                        <span key={network} className="network-badge text-xs">
                          {network}
                        </span>
                      ))}
                    </div>
                  </div>

                  <svg
                    className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          {/* Security Note */}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            By connecting, you agree that you control your own keys.
            <br />
            We never have access to your funds.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};