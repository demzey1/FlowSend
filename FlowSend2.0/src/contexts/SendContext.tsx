import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { 
  SendFormState, 
  Recipient, 
  NetworkId, 
  AssetSymbol, 
  TransactionState,
  FeeBreakdown,
  RouteQuote 
} from '@/types/web3';
import { useWallet } from '@/contexts/WalletContext';
import { useTokenBalances } from '@/hooks/useTokenBalances';

interface SendContextType {
  form: SendFormState;
  transaction: TransactionState;
  quote: RouteQuote | null;
  isLoadingQuote: boolean;
  
  // Token balances
  tokenBalances: Partial<Record<AssetSymbol, string>>;
  isLoadingBalances: boolean;
  refetchBalances: () => Promise<void>;
  
  // Form actions
  setSourceNetwork: (network: NetworkId) => void;
  setAsset: (asset: AssetSymbol) => void;
  addRecipient: () => void;
  removeRecipient: (id: string) => void;
  updateRecipient: (id: string, updates: Partial<Recipient>) => void;
  
  // Transaction actions
  fetchQuote: () => Promise<void>;
  executeSend: () => Promise<void>;
  resetTransaction: () => void;
  
  // Computed values
  totalAmount: string;
  canAddRecipient: boolean;
  isFormValid: boolean;
  hasInsufficientBalance: boolean;
  availableBalance: string;
}

const createEmptyRecipient = (): Recipient => ({
  id: crypto.randomUUID(),
  address: '',
  amount: '',
  destinationNetwork: 'ethereum',
  isValid: false,
});

const initialFormState: SendFormState = {
  sourceNetwork: 'ethereum',
  asset: 'USDT',
  recipients: [createEmptyRecipient()],
};

const initialTransactionState: TransactionState = {
  status: 'idle',
};

const SendContext = createContext<SendContextType | undefined>(undefined);

export const useSend = (): SendContextType => {
  const context = useContext(SendContext);
  if (!context) {
    throw new Error('useSend must be used within a SendProvider');
  }
  return context;
};

interface SendProviderProps {
  children: ReactNode;
}

export const SendProvider: React.FC<SendProviderProps> = ({ children }) => {
  const { wallet } = useWallet();
  const { balances: tokenBalances, isLoading: isLoadingBalances, refetch: refetchBalances } = useTokenBalances({
    address: wallet.address,
    network: wallet.network,
    walletType: wallet.walletType,
  });

  const [form, setForm] = useState<SendFormState>(initialFormState);
  const [transaction, setTransaction] = useState<TransactionState>(initialTransactionState);
  const [quote, setQuote] = useState<RouteQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);

  // Form actions
  const setSourceNetwork = useCallback((network: NetworkId) => {
    setForm(prev => ({ ...prev, sourceNetwork: network }));
    setQuote(null);
  }, []);

  const setAsset = useCallback((asset: AssetSymbol) => {
    setForm(prev => ({ ...prev, asset }));
    setQuote(null);
  }, []);

  const addRecipient = useCallback(() => {
    if (form.recipients.length >= 5) return;
    
    setForm(prev => ({
      ...prev,
      recipients: [...prev.recipients, createEmptyRecipient()],
    }));
    setQuote(null);
  }, [form.recipients.length]);

  const removeRecipient = useCallback((id: string) => {
    if (form.recipients.length <= 1) return;
    
    setForm(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r.id !== id),
    }));
    setQuote(null);
  }, [form.recipients.length]);

  const updateRecipient = useCallback((id: string, updates: Partial<Recipient>) => {
    setForm(prev => ({
      ...prev,
      recipients: prev.recipients.map(r => 
        r.id === id ? { ...r, ...updates } : r
      ),
    }));
    setQuote(null);
  }, []);

  // Calculate total amount
  const totalAmount = form.recipients.reduce((sum, r) => {
    const amount = parseFloat(r.amount) || 0;
    return sum + amount;
  }, 0).toString();

  // Get available balance for selected asset
  const availableBalance = tokenBalances[form.asset] || '0';

  // Check for insufficient balance
  const hasInsufficientBalance = parseFloat(totalAmount) > parseFloat(availableBalance);

  // Check if can add more recipients
  const canAddRecipient = form.recipients.length < 5;

  // Check if form is valid (includes balance check)
  const isFormValid = form.recipients.every(r => 
    r.address.length > 0 && 
    parseFloat(r.amount) > 0 && 
    r.isValid
  ) && !hasInsufficientBalance;

  // Fetch quote from backend
  const fetchQuote = useCallback(async () => {
    if (!isFormValid) return;
    
    setIsLoadingQuote(true);
    
    try {
      // TODO: Call edge function to compute route
      // For now, simulate a quote
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockQuote: RouteQuote = {
        estimatedOutput: totalAmount,
        feeBreakdown: {
          processingFee: '2.50',
          networkFee: '0.50',
          total: '3.00',
          estimatedTime: '2-5 minutes',
        },
        route: [
          { type: 'process', description: 'Secure processing', network: form.sourceNetwork },
          { type: 'transfer', description: 'Fund distribution', network: form.recipients[0].destinationNetwork },
        ],
        expiresAt: Date.now() + 60000, // 1 minute
      };
      
      setQuote(mockQuote);
    } catch (error) {
      console.error('Failed to fetch quote:', error);
    } finally {
      setIsLoadingQuote(false);
    }
  }, [isFormValid, totalAmount, form.sourceNetwork, form.recipients]);

  // Execute the send transaction
  const executeSend = useCallback(async () => {
    if (!quote) return;
    
    setTransaction({ status: 'preparing', startedAt: Date.now() });
    
    try {
      // Step 1: Prepare route
      await new Promise(resolve => setTimeout(resolve, 1000));
      setTransaction(prev => ({ ...prev, status: 'awaiting-approval' }));
      
      // Step 2: Await wallet approval
      // In real implementation, this would trigger wallet popup
      await new Promise(resolve => setTimeout(resolve, 2000));
      setTransaction(prev => ({ ...prev, status: 'processing' }));
      
      // Step 3: Processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      setTransaction(prev => ({ ...prev, status: 'distributing' }));
      
      // Step 4: Distributing
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Step 5: Complete
      setTransaction({
        status: 'complete',
        txHash: '0x' + Math.random().toString(16).slice(2),
        recipientTxHashes: form.recipients.reduce((acc, r) => ({
          ...acc,
          [r.id]: '0x' + Math.random().toString(16).slice(2),
        }), {}),
        completedAt: Date.now(),
      });
    } catch (error: any) {
      setTransaction({
        status: 'failed',
        error: error.message || 'Transaction failed. Your funds are safe.',
      });
    }
  }, [quote, form.recipients]);

  // Reset transaction state
  const resetTransaction = useCallback(() => {
    setTransaction(initialTransactionState);
    setQuote(null);
  }, []);

  return (
    <SendContext.Provider
      value={{
        form,
        transaction,
        quote,
        isLoadingQuote,
        tokenBalances,
        isLoadingBalances,
        refetchBalances,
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
      }}
    >
      {children}
    </SendContext.Provider>
  );
};
