# CrossSend - Multi-Network Multi-Send DApp

> A premium, non-custodial Web3 application for sending tokens to multiple recipients across Ethereum and Solana networks.

## 🎯 Recent Updates (January 30, 2026)

This codebase has been updated with the following changes:

### ✅ Network Restriction
- **Supported Networks:** Ethereum and Solana only
- **Removed:** BSC/BNB Chain support
- **Type Safety:** NetworkId restricted to `'ethereum' | 'solana'`

### ✅ Official Chain Logos
- **Ethereum:** https://cryptologos.cc/logos/ethereum-eth-logo.svg
- **Solana:** https://cryptologos.cc/logos/solana-sol-logo.svg
- Displayed in network selectors and recipient forms

### ✅ Cross-Network Functionality
- Send USDT from Ethereum → Solana (and vice versa)
- Each recipient can have a different destination network
- Address validation adapts to network type
- No visible "bridge" UI (complexity abstracted)

### ✅ Enhanced UX
- Low balance warnings with clear deficit messaging
- Network-aware explorer links (Etherscan/Solscan)
- Disabled send button states with explanations
- Proper error handling throughout

---

## 📚 Documentation

This update includes comprehensive documentation:

- **[CHANGES.md](./CHANGES.md)** - Full change log with before/after comparisons
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Developer quick reference guide

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or Bun
- MetaMask, Rabby, or Phantom wallet

### Installation
```bash
npm install
# or
bun install
```

### Development
```bash
npm run dev
# or
bun run dev
```

Application runs at `http://localhost:5173`

### Build
```bash
npm run build
# Output in dist/
```

---

## 🏗️ Architecture

### Frontend Stack
- **Framework:** React 18 + TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Animations:** Framer Motion
- **Web3:** ethers.js + @solana/web3.js
- **State:** React Context API

### Key Components

```
src/
├── components/
│   ├── send/
│   │   ├── SendDashboard.tsx        # Main interface
│   │   ├── NetworkSelector.tsx      # Network picker (ETH/SOL)
│   │   ├── AssetSelector.tsx        # Token picker
│   │   ├── RecipientManager.tsx     # Multi-recipient form
│   │   ├── FeePreview.tsx           # Fee breakdown
│   │   ├── ProgressTimeline.tsx     # Transaction status
│   │   └── LowBalanceWarning.tsx    # Balance alerts
│   └── wallet/
│       ├── WalletButton.tsx         # Connection UI
│       └── WalletConnectModal.tsx   # Wallet selection
├── contexts/
│   ├── WalletContext.tsx            # Wallet state management
│   └── SendContext.tsx              # Send form state
├── hooks/
│   └── useTokenBalances.ts          # Balance fetching
└── types/
    └── web3.ts                      # Type definitions
```

---

## 🔑 Key Features

### Multi-Network Support
- **Ethereum Mainnet** (EVM)
  - MetaMask, Rabby compatible
  - Supports ETH, USDT, USDC
  
- **Solana Mainnet**
  - Phantom wallet compatible
  - Supports SOL, USDT, USDC

### Multi-Recipient Sends
- Send to up to 5 recipients
- Each recipient can be on a different network
- Single transaction signature
- Optimized routing (abstracted from user)

### Non-Custodial Architecture
- No private key handling
- All transactions user-signed
- Funds never leave user's control
- Clear security messaging

### Premium UX
- Dark mode glassmorphism design
- Smooth animations and transitions
- Real-time balance updates
- Clear fee breakdowns
- Explicit error messaging

---

## 🔧 Configuration

### Network Settings
All network configurations in `src/types/web3.ts`:

```typescript
export const NETWORKS = {
  ethereum: {
    chainId: 1,
    rpcUrl: 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io',
    // ... other config
  },
  solana: {
    chainId: 0,
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://solscan.io',
    // ... other config
  }
};
```

### Asset Configuration
Token addresses in `src/types/web3.ts`:

```typescript
export const ASSETS = {
  USDT: {
    contractAddresses: {
      ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      solana: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    }
  },
  // ... other assets
};
```

---

## 🚨 Known Limitations

### Current Implementation Status

✅ **Fully Functional:**
- Network restriction (ETH/SOL only)
- Official logo display
- Cross-network recipient selection
- Address validation (regex-based)
- Low balance detection
- UI/UX components

⚠️ **Mock Implementation:**
- Route computation (uses mock data)
- Fee calculation (simulated)
- Transaction execution (simulated)

🔨 **Needs Implementation:**
- Actual Squid Router API integration
- Real Solana balance fetching
- Smart contract deployment
- Transaction monitoring
- Backend edge functions

See [CHANGES.md](./CHANGES.md) for details.

---

## 🔒 Security Considerations

### What We Do
- ✅ Validate all user inputs
- ✅ Never handle private keys
- ✅ Clear transaction previews
- ✅ Type-safe network handling
- ✅ Non-custodial architecture

### What You Should Do
- 🔐 Audit smart contracts before production
- 🔐 Use environment variables for RPC URLs
- 🔐 Implement rate limiting
- 🔐 Add transaction monitoring
- 🔐 Security audit before mainnet

---

## 📦 Deployment

### Environment Variables
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_key
```

### Build & Deploy
```bash
# Build
npm run build

# Preview
npm run preview

# Deploy to your platform
# (Vercel, Netlify, AWS, etc.)
```

---

## 🤝 Contributing

This is a production codebase with strict change control:

1. **Critical Rule:** Only modify files explicitly listed in tasks
2. **No Refactoring:** Preserve existing structure
3. **Minimal Changes:** Surgical edits only
4. **Type Safety:** All changes must be TypeScript-safe
5. **Documentation:** Update docs for all changes

See [CHANGES.md](./CHANGES.md) for change guidelines.

---

## 📞 Support

For technical questions about this implementation:
1. Review [CHANGES.md](./CHANGES.md)
2. Check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)
3. Examine type definitions in `src/types/web3.ts`

---

**Built with ❤️ for the Web3 community**

**Status:** ✅ Ready for Backend Integration
**Last Updated:** January 30, 2026
**Version:** 1.0.0
