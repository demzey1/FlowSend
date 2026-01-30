import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TransactionStatus } from '@/types/web3';
import { cn } from '@/lib/utils';

interface ProgressTimelineProps {
  status: TransactionStatus;
  error?: string;
}

interface Step {
  id: TransactionStatus;
  label: string;
  description: string;
}

const steps: Step[] = [
  { id: 'preparing', label: 'Preparing', description: 'Setting up secure route' },
  { id: 'awaiting-approval', label: 'Approval', description: 'Awaiting your signature' },
  { id: 'processing', label: 'Processing', description: 'Confirming securely' },
  { id: 'distributing', label: 'Distributing', description: 'Sending to recipients' },
  { id: 'complete', label: 'Complete', description: 'Transfer successful' },
];

const getStepState = (stepId: TransactionStatus, currentStatus: TransactionStatus): 'pending' | 'active' | 'complete' | 'failed' => {
  const stepOrder = ['preparing', 'awaiting-approval', 'processing', 'distributing', 'complete'];
  const stepIndex = stepOrder.indexOf(stepId);
  const currentIndex = stepOrder.indexOf(currentStatus);

  if (currentStatus === 'failed') {
    if (stepIndex <= currentIndex) return 'failed';
    return 'pending';
  }

  if (stepIndex < currentIndex) return 'complete';
  if (stepIndex === currentIndex) return 'active';
  return 'pending';
};

export const ProgressTimeline: React.FC<ProgressTimelineProps> = ({
  status,
  error,
}) => {
  if (status === 'idle') return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-8"
    >
      <div className="space-y-6">
        {steps.map((step, index) => {
          const state = getStepState(step.id, status);
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex gap-4">
              {/* Indicator and Line */}
              <div className="flex flex-col items-center">
                <motion.div
                  initial={false}
                  animate={{
                    scale: state === 'active' ? [1, 1.1, 1] : 1,
                  }}
                  transition={{
                    duration: 1,
                    repeat: state === 'active' ? Infinity : 0,
                  }}
                  className={cn(
                    'progress-step-indicator',
                    state === 'pending' && 'pending',
                    state === 'active' && 'active',
                    state === 'complete' && 'complete',
                    state === 'failed' && 'failed'
                  )}
                >
                  <AnimatePresence mode="wait">
                    {state === 'complete' ? (
                      <motion.svg
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </motion.svg>
                    ) : state === 'failed' ? (
                      <motion.svg
                        key="x"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </motion.svg>
                    ) : state === 'active' ? (
                      <motion.div
                        key="spinner"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="h-4 w-4 rounded-full border-2 border-current border-t-transparent"
                      />
                    ) : (
                      <motion.span key="number">{index + 1}</motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Connecting Line */}
                {!isLast && (
                  <div className={cn(
                    'w-0.5 flex-1 min-h-[2rem] mt-2',
                    state === 'complete' ? 'bg-success' :
                    state === 'failed' ? 'bg-destructive' :
                    'bg-border'
                  )} />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-6">
                <h4 className={cn(
                  'font-medium',
                  state === 'active' && 'text-primary',
                  state === 'complete' && 'text-success',
                  state === 'failed' && 'text-destructive',
                  state === 'pending' && 'text-muted-foreground'
                )}>
                  {step.label}
                </h4>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error Message */}
      {status === 'failed' && error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-lg bg-destructive/10 border border-destructive/20 p-4"
        >
          <div className="flex gap-3">
            <svg className="h-5 w-5 text-destructive flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-medium text-destructive">Something went wrong</p>
              <p className="text-sm text-muted-foreground mt-1">{error}</p>
              <p className="text-sm text-success mt-2 flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Your funds are safe
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Success Celebration */}
      {status === 'complete' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-lg bg-success/10 border border-success/20 p-4 text-center"
        >
          <div className="flex items-center justify-center gap-2 text-success">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium">Transfer Complete!</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            All recipients have received their funds
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};
