import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Recipient, NetworkId, NETWORKS } from '@/types/web3';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface RecipientManagerProps {
  recipients: Recipient[];
  onAddRecipient: () => void;
  onRemoveRecipient: (id: string) => void;
  onUpdateRecipient: (id: string, updates: Partial<Recipient>) => void;
  canAdd: boolean;
  assetSymbol: string;
}

export const RecipientManager: React.FC<RecipientManagerProps> = ({
  recipients,
  onAddRecipient,
  onRemoveRecipient,
  onUpdateRecipient,
  canAdd,
  assetSymbol,
}) => {
  // Basic address validation
  const validateAddress = useCallback((address: string, network: NetworkId): { isValid: boolean; error?: string } => {
    if (!address) {
      return { isValid: false };
    }

    if (network === 'solana') {
      // Solana addresses are base58, 32-44 characters
      const solanaRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
      if (!solanaRegex.test(address)) {
        return { isValid: false, error: 'Invalid Solana address' };
      }
      return { isValid: true };
    } else {
      // EVM addresses are 0x + 40 hex characters
      const evmRegex = /^0x[a-fA-F0-9]{40}$/;
      if (!evmRegex.test(address)) {
        return { isValid: false, error: 'Invalid address format' };
      }
      return { isValid: true };
    }
  }, []);

  const handleAddressChange = (id: string, address: string, network: NetworkId) => {
    const validation = validateAddress(address, network);
    onUpdateRecipient(id, {
      address,
      isValid: validation.isValid,
      validationError: validation.error,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground">
          Recipients ({recipients.length}/5)
        </label>
        {canAdd && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddRecipient}
            className="gap-1 text-primary hover:text-primary"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Recipient
          </Button>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {recipients.map((recipient, index) => (
          <motion.div
            key={recipient.id}
            layout
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.2 }}
            className="glass-card p-4"
          >
            <div className="flex items-start gap-3">
              {/* Recipient Number */}
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                {index + 1}
              </div>

              {/* Form Fields */}
              <div className="flex-1 space-y-3">
                {/* Address Input */}
                <div className="space-y-1">
                  <Input
                    placeholder={recipient.destinationNetwork === 'solana' 
                      ? 'Solana address (e.g., 9wFF...)'
                      : 'Wallet address (0x...)'
                    }
                    value={recipient.address}
                    onChange={(e) => handleAddressChange(
                      recipient.id, 
                      e.target.value, 
                      recipient.destinationNetwork
                    )}
                    className={cn(
                      'input-glow bg-background/50 font-mono text-sm',
                      recipient.validationError && 'border-destructive',
                      recipient.isValid && recipient.address && 'border-success'
                    )}
                  />
                  {recipient.validationError && (
                    <p className="text-xs text-destructive">{recipient.validationError}</p>
                  )}
                </div>

                {/* Amount and Network Row */}
                <div className="flex gap-3">
                  {/* Amount */}
                  <div className="relative flex-1">
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={recipient.amount}
                      onChange={(e) => onUpdateRecipient(recipient.id, { amount: e.target.value })}
                      className="input-glow bg-background/50 pr-16"
                      min="0"
                      step="0.01"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      {assetSymbol}
                    </span>
                  </div>

                  {/* Destination Network */}
                  <Select
                    value={recipient.destinationNetwork}
                    onValueChange={(value: NetworkId) => {
                      onUpdateRecipient(recipient.id, { destinationNetwork: value });
                      // Re-validate address for new network
                      if (recipient.address) {
                        const validation = validateAddress(recipient.address, value);
                        onUpdateRecipient(recipient.id, {
                          isValid: validation.isValid,
                          validationError: validation.error,
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="w-40 bg-background/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-border/50">
                      {Object.values(NETWORKS).map((network) => {
                        const Icon = network.icon && network.icon.startsWith('http')
                          ? (<img src={network.icon} alt={`${network.name} logo`} className="h-4 w-4 object-contain" />)
                          : (<span>{network.icon}</span>);

                        return (
                          <SelectItem key={network.id} value={network.id}>
                            <div className="flex items-center gap-2">
                              <span>{Icon}</span>
                              <span>{network.name}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Remove Button */}
              {recipients.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveRecipient(recipient.id)}
                  className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Add More CTA when at limit */}
      {!canAdd && (
        <p className="text-center text-sm text-muted-foreground">
          Maximum 5 recipients reached
        </p>
      )}
    </div>
  );
};
