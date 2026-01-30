import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AssetSymbol } from '@/types/web3';

interface LowBalanceWarningProps {
  asset: AssetSymbol;
  required: string;
  available: string;
}

export const LowBalanceWarning: React.FC<LowBalanceWarningProps> = ({
  asset,
  required,
  available,
}) => {
  const deficit = (parseFloat(required) - parseFloat(available)).toFixed(4);

  return (
    <Alert variant="destructive" className="border-red-500/50 bg-red-500/10">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription className="text-sm">
        Insufficient {asset} balance. You need {deficit} more {asset} to complete this transaction.
        <br />
        <span className="text-xs text-muted-foreground">
          Available: {parseFloat(available).toLocaleString()} {asset} | Required: {parseFloat(required).toLocaleString()} {asset}
        </span>
      </AlertDescription>
    </Alert>
  );
};
