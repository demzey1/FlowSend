import React from 'react';
import { motion } from 'framer-motion';
import { FeeBreakdown as FeeBreakdownType, RouteQuote } from '@/types/web3';
import { cn } from '@/lib/utils';

interface FeePreviewProps {
  quote: RouteQuote | null;
  isLoading: boolean;
  totalAmount: string;
  assetSymbol: string;
}

export const FeePreview: React.FC<FeePreviewProps> = ({
  quote,
  isLoading,
  totalAmount,
  assetSymbol,
}) => {
  if (isLoading) {
    return (
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent"
          />
          <span className="text-sm text-muted-foreground">Calculating best route...</span>
        </div>
        
        {/* Skeleton loader */}
        <div className="space-y-3">
          <div className="h-4 w-3/4 skeleton" />
          <div className="h-4 w-1/2 skeleton" />
          <div className="h-4 w-2/3 skeleton" />
        </div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="glass-card p-6">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <svg className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter recipient details to see fees
          </p>
        </div>
      </div>
    );
  }

  const { feeBreakdown } = quote;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div className="border-b border-border/50 bg-secondary/30 px-6 py-4">
        <h3 className="font-medium">Transfer Summary</h3>
      </div>

      {/* Fee Breakdown */}
      <div className="p-6 space-y-4">
        {/* Total Sending */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Sending</span>
          <span className="font-medium">
            {parseFloat(totalAmount).toLocaleString()} {assetSymbol}
          </span>
        </div>

        {/* Processing Fee */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Processing fee</span>
            <div className="group relative">
              <svg className="h-4 w-4 text-muted-foreground/60 cursor-help" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block">
                <div className="glass-card rounded-lg px-3 py-2 text-xs whitespace-nowrap">
                  Secure route optimization
                </div>
              </div>
            </div>
          </div>
          <span className="text-muted-foreground">${feeBreakdown.processingFee}</span>
        </div>

        {/* Network Fee */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Network fee</span>
            <div className="group relative">
              <svg className="h-4 w-4 text-muted-foreground/60 cursor-help" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block">
                <div className="glass-card rounded-lg px-3 py-2 text-xs whitespace-nowrap">
                  Network confirmation costs
                </div>
              </div>
            </div>
          </div>
          <span className="text-muted-foreground">${feeBreakdown.networkFee}</span>
        </div>

        {/* Divider */}
        <div className="border-t border-border/50" />

        {/* Total Fees */}
        <div className="flex items-center justify-between">
          <span className="font-medium">Total fees</span>
          <span className="font-medium">${feeBreakdown.total}</span>
        </div>

        {/* Estimated Time */}
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Estimated time</span>
          <span className="text-muted-foreground">{feeBreakdown.estimatedTime}</span>
        </div>

        {/* Route Info */}
        <div className="mt-4 rounded-lg bg-secondary/30 p-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <svg className="h-4 w-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>Secure multi-step transfer</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
