import React from 'react';
import { motion } from 'framer-motion';
import { NETWORKS, NetworkId } from '@/types/web3';
import { cn } from '@/lib/utils';

interface NetworkSelectorProps {
  value: NetworkId;
  onChange: (network: NetworkId) => void;
  label?: string;
  disabled?: boolean;
  availableNetworks?: NetworkId[];
}

export const NetworkSelector: React.FC<NetworkSelectorProps> = ({
  value,
  onChange,
  label,
  disabled = false,
  availableNetworks = ['ethereum', 'solana'],
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-muted-foreground">{label}</label>
      )}
      <div className="flex gap-2">
        {availableNetworks.map((networkId) => {
          const network = NETWORKS[networkId];
          const isSelected = value === networkId;

          const Icon = network.icon && network.icon.startsWith('http')
            ? (<img src={network.icon} alt={`${network.name} logo`} className="h-8 w-8 object-contain" />)
            : (<span className="text-2xl">{network.icon}</span>);

          return (
            <motion.button
              key={networkId}
              whileHover={{ scale: disabled ? 1 : 1.02 }}
              whileTap={{ scale: disabled ? 1 : 0.98 }}
              onClick={() => !disabled && onChange(networkId)}
              disabled={disabled}
              className={cn(
                'flex flex-1 flex-col items-center gap-2 rounded-xl border p-4 transition-all duration-200',
                isSelected
                  ? 'border-primary bg-primary/10 shadow-glow'
                  : 'border-border/50 bg-secondary/30 hover:border-primary/50 hover:bg-secondary/50',
                disabled && 'cursor-not-allowed opacity-50'
              )}
            >
              <span>{Icon}</span>
              <span className={cn(
                'text-sm font-medium',
                isSelected ? 'text-primary' : 'text-foreground'
              )}>
                {network.name}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};