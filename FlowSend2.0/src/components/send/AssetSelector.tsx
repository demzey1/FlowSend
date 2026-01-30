import React from 'react';
import { motion } from 'framer-motion';
import { ASSETS, AssetSymbol, NetworkId, getAssetsForNetwork } from '@/types/web3';
import { cn } from '@/lib/utils';

interface AssetSelectorProps {
  value: AssetSymbol;
  onChange: (asset: AssetSymbol) => void;
  sourceNetwork: NetworkId;
  disabled?: boolean;
  balances?: Partial<Record<AssetSymbol, string>>;
}

export const AssetSelector: React.FC<AssetSelectorProps> = ({
  value,
  onChange,
  sourceNetwork,
  disabled = false,
  balances = {},
}) => {
  const availableAssets = getAssetsForNetwork(sourceNetwork);

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-muted-foreground">Asset</label>
      <div className="grid grid-cols-3 gap-2">
        {availableAssets.map((assetSymbol) => {
          const asset = ASSETS[assetSymbol];
          const isSelected = value === assetSymbol;
          const balance = balances[assetSymbol] || '0.00';

          return (
            <motion.button
              key={assetSymbol}
              whileHover={{ scale: disabled ? 1 : 1.02 }}
              whileTap={{ scale: disabled ? 1 : 0.98 }}
              onClick={() => !disabled && onChange(assetSymbol)}
              disabled={disabled}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-xl border p-3 transition-all duration-200',
                isSelected
                  ? 'border-primary bg-primary/10 shadow-glow'
                  : 'border-border/50 bg-secondary/30 hover:border-primary/50 hover:bg-secondary/50',
                disabled && 'cursor-not-allowed opacity-50'
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{asset.icon}</span>
                <span className={cn(
                  'font-medium',
                  isSelected ? 'text-primary' : 'text-foreground'
                )}>
                  {asset.symbol}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {parseFloat(balance).toLocaleString(undefined, { 
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 4 
                })}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
