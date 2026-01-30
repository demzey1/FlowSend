import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWallet } from '@/contexts/WalletContext';
import { useSend } from '@/contexts/SendContext';
import { Header } from '@/components/layout/Header';
import { NetworkSelector } from '@/components/send/NetworkSelector';
import { AssetSelector } from '@/components/send/AssetSelector';
import { RecipientManager } from '@/components/send/RecipientManager';
import { FeePreview } from '@/components/send/FeePreview';
import { ProgressTimeline } from '@/components/send/ProgressTimeline';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

export const SendDashboard: React.FC = () => {
  const { wallet } = useWallet();
  const {
    form,
    transaction,
    quote,
    isLoadingQuote,
    tokenBalances,
    isLoadingBalances,
    setSourceNetwork,
    setAsset,
    addRecipient,
    removeRecipient,
    updateRecipient,
    fetchQuote,
    executeSend,
    resetTransaction,
    totalAmount,
    canAddRecipient,
    isFormValid,
    hasInsufficientBalance,
    availableBalance,
  } = useSend();

  const [showConfirmModal, setShowConfirmModal] = React.useState(false);

  // Auto-fetch quote when form is valid
  useEffect(() => {
    const debounce = setTimeout(() => {
      if (isFormValid && wallet.isConnected) {
        fetchQuote();
      }
    }, 500);
    return () => clearTimeout(debounce);
  }, [isFormValid, wallet.isConnected, form]);

  const handleSendClick = () => {
    if (quote) {
      setShowConfirmModal(true);
    }
  };

  const handleConfirmSend = async () => {
    setShowConfirmModal(false);
    await executeSend();
  };

  // Show progress overlay during transaction
  const isTransacting = transaction.status !== 'idle';

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Main Content */}
      <main className="container mx-auto px-6 pt-24 pb-12">
        <AnimatePresence mode="wait">
          {isTransacting ? (
            <motion.div
              key="progress"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-xl pt-12"
            >
              <ProgressTimeline
                status={transaction.status}
                error={transaction.error}
              />

              {/* Action Buttons for Complete/Failed */}
              {(transaction.status === 'complete' || transaction.status === 'failed') && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex justify-center gap-4"
                >
                  {transaction.status === 'complete' && transaction.txHash && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        // Open appropriate explorer based on source network
                        const explorerUrl = form.sourceNetwork === 'solana' 
                          ? `https://solscan.io/tx/${transaction.txHash}`
                          : `https://etherscan.io/tx/${transaction.txHash}`;
                        window.open(explorerUrl, '_blank');
                      }}
                    >
                      View on Explorer
                    </Button>
                  )}
                  <Button onClick={resetTransaction} className="btn-premium">
                    {transaction.status === 'complete' ? 'Send More' : 'Try Again'}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Hero Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto max-w-2xl text-center mb-12"
              >
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                  Send to <span className="text-gradient">Multiple Recipients</span>
                </h1>
                <p className="text-lg text-muted-foreground">
                  Send USDT, USDC, or native tokens to up to 5 wallets across different networks—with one signature.
                </p>
              </motion.div>

              {/* Main Grid */}
              <div className="grid gap-8 lg:grid-cols-3">
                {/* Left Column - Source Configuration */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-6"
                >
                  <div className="glass-card p-6">
                    <h2 className="text-lg font-medium mb-6">Send From</h2>
                    
                    <NetworkSelector
                      value={form.sourceNetwork}
                      onChange={setSourceNetwork}
                      label="Network"
                      disabled={!wallet.isConnected}
                    />

                    <div className="mt-6">
                      <AssetSelector
                        value={form.asset}
                        onChange={setAsset}
                        sourceNetwork={form.sourceNetwork}
                        disabled={!wallet.isConnected}
                        balances={tokenBalances}
                      />
                      {isLoadingBalances && (
                        <p className="mt-2 text-xs text-muted-foreground animate-pulse">
                          Fetching balances...
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Connect Wallet Prompt */}
                  {!wallet.isConnected && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="glass-card p-6 text-center"
                    >
                      <div className="mb-4 flex justify-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                          <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                      </div>
                      <p className="text-muted-foreground mb-4">
                        Connect your wallet to start sending
                      </p>
                    </motion.div>
                  )}
                </motion.div>

                {/* Center Column - Recipients */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="lg:col-span-1"
                >
                  <div className="glass-card p-6">
                    <h2 className="text-lg font-medium mb-6">Recipients</h2>
                    
                    <RecipientManager
                      recipients={form.recipients}
                      onAddRecipient={addRecipient}
                      onRemoveRecipient={removeRecipient}
                      onUpdateRecipient={updateRecipient}
                      canAdd={canAddRecipient}
                      assetSymbol={form.asset}
                    />
                  </div>
                </motion.div>

                {/* Right Column - Fee Preview & Action */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-6"
                >
                  <FeePreview
                    quote={quote}
                    isLoading={isLoadingQuote}
                    totalAmount={totalAmount}
                    assetSymbol={form.asset}
                  />

                  {/* Insufficient Balance Warning */}
                  {hasInsufficientBalance && wallet.isConnected && (
                    <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                      <div className="flex items-start gap-3">
                        <svg className="h-5 w-5 text-destructive shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-destructive">Insufficient Balance</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            You need {totalAmount} {form.asset} but only have{' '}
                            {parseFloat(availableBalance).toLocaleString(undefined, { 
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 6 
                            })} {form.asset} available.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Send Button */}
                  <Button
                    onClick={handleSendClick}
                    disabled={!wallet.isConnected || !quote || !isFormValid || hasInsufficientBalance}
                    className="btn-premium w-full py-6 text-lg"
                  >
                    {!wallet.isConnected ? 'Connect Wallet First' :
                     hasInsufficientBalance ? 'Insufficient Balance' :
                     !isFormValid ? 'Complete Recipient Details' :
                     isLoadingQuote ? 'Calculating...' :
                     'Review & Send'}
                  </Button>

                  {/* Security Note */}
                  <p className="text-center text-xs text-muted-foreground">
                    You will be asked to sign a transaction in your wallet.
                    <br />
                    We never have access to your funds.
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Confirmation Modal */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="glass-card max-w-md border-border/50 bg-card/95">
          <DialogHeader>
            <DialogTitle>Confirm Transfer</DialogTitle>
            <DialogDescription>
              Review the details below before signing
            </DialogDescription>
          </DialogHeader>

          {quote && (
            <div className="space-y-4 py-4">
              {/* Recipients Summary */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Sending to {form.recipients.length} recipient{form.recipients.length > 1 ? 's' : ''}</p>
                {form.recipients.map((r, i) => (
                  <div key={r.id} className="flex justify-between text-sm">
                    <span className="font-mono text-muted-foreground">
                      {r.address.slice(0, 8)}...{r.address.slice(-6)}
                    </span>
                    <span>{r.amount} {form.asset}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border/50" />

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="font-medium">{totalAmount} {form.asset}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Fees</span>
                  <span>${quote.feeBreakdown.total}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Time</span>
                  <span>{quote.feeBreakdown.estimatedTime}</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmSend} className="btn-premium">
              Sign & Send
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
