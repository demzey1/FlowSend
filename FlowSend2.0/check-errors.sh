#!/bin/bash
echo "=== Checking for Common Errors ==="
echo ""

echo "1. Checking for BSC/BNB references in code..."
BSC_COUNT=$(grep -ri "bsc\|bnb" --include="*.ts" --include="*.tsx" src/ | grep -v "TabsContent\|TOKEN_PROGRAM" | wc -l)
if [ $BSC_COUNT -eq 0 ]; then
  echo "   ✅ No BSC/BNB references in source code"
else
  echo "   ❌ Found $BSC_COUNT BSC/BNB references:"
  grep -ri "bsc\|bnb" --include="*.ts" --include="*.tsx" src/ | grep -v "TabsContent\|TOKEN_PROGRAM"
fi
echo ""

echo "2. Checking for syntax errors in key files..."
node -c src/types/web3.ts 2>&1 && echo "   ✅ web3.ts - OK" || echo "   ❌ web3.ts has errors"
node -c src/contexts/WalletContext.tsx 2>&1 && echo "   ✅ WalletContext.tsx - OK" || echo "   ❌ WalletContext.tsx has errors"
node -c src/contexts/SendContext.tsx 2>&1 && echo "   ✅ SendContext.tsx - OK" || echo "   ❌ SendContext.tsx has errors"
node -c src/hooks/useTokenBalances.ts 2>&1 && echo "   ✅ useTokenBalances.ts - OK" || echo "   ❌ useTokenBalances.ts has errors"
node -c src/components/send/SendDashboard.tsx 2>&1 && echo "   ✅ SendDashboard.tsx - OK" || echo "   ❌ SendDashboard.tsx has errors"
node -c src/components/send/LowBalanceWarning.tsx 2>&1 && echo "   ✅ LowBalanceWarning.tsx - OK" || echo "   ❌ LowBalanceWarning.tsx has errors"
echo ""

echo "3. Checking file structure..."
[ -f "src/types/web3.ts" ] && echo "   ✅ src/types/web3.ts exists" || echo "   ❌ src/types/web3.ts missing"
[ -f "src/components/send/LowBalanceWarning.tsx" ] && echo "   ✅ LowBalanceWarning.tsx exists" || echo "   ❌ LowBalanceWarning.tsx missing"
[ -f "CHANGES.md" ] && echo "   ✅ CHANGES.md exists" || echo "   ❌ CHANGES.md missing"
[ -f "QUICK_REFERENCE.md" ] && echo "   ✅ QUICK_REFERENCE.md exists" || echo "   ❌ QUICK_REFERENCE.md missing"
echo ""

echo "4. Checking import consistency..."
IMPORT_ERRORS=$(grep -r "from '@/types/web3'" src/ --include="*.ts" --include="*.tsx" | grep -E "NetworkId|NETWORKS|AssetSymbol|ASSETS" | wc -l)
if [ $IMPORT_ERRORS -gt 0 ]; then
  echo "   ✅ Found $IMPORT_ERRORS valid imports from web3.ts"
else
  echo "   ⚠️  No imports from web3.ts found"
fi
echo ""

echo "5. Checking for missing exports in web3.ts..."
grep -q "export type NetworkId" src/types/web3.ts && echo "   ✅ NetworkId exported" || echo "   ❌ NetworkId not exported"
grep -q "export const NETWORKS" src/types/web3.ts && echo "   ✅ NETWORKS exported" || echo "   ❌ NETWORKS not exported"
grep -q "export type AssetSymbol" src/types/web3.ts && echo "   ✅ AssetSymbol exported" || echo "   ❌ AssetSymbol not exported"
grep -q "export const ASSETS" src/types/web3.ts && echo "   ✅ ASSETS exported" || echo "   ❌ ASSETS not exported"
grep -q "export interface WalletState" src/types/web3.ts && echo "   ✅ WalletState exported" || echo "   ❌ WalletState not exported"
grep -q "export interface Recipient" src/types/web3.ts && echo "   ✅ Recipient exported" || echo "   ❌ Recipient not exported"
grep -q "export interface TransactionState" src/types/web3.ts && echo "   ✅ TransactionState exported" || echo "   ❌ TransactionState not exported"
echo ""

echo "6. Checking official logo URLs..."
grep -q "cryptologos.cc/logos/ethereum-eth-logo.svg" src/types/web3.ts && echo "   ✅ Ethereum logo URL correct" || echo "   ❌ Ethereum logo URL missing"
grep -q "cryptologos.cc/logos/solana-sol-logo.svg" src/types/web3.ts && echo "   ✅ Solana logo URL correct" || echo "   ❌ Solana logo URL missing"
echo ""

echo "=== Error Check Complete ==="
