

# 🌐 CrossSend — Non-Custodial Multi-Network Multi-Send

A premium, institution-grade Web3 desktop application for sending USDT/USDC/native assets to up to 5 recipients across Ethereum and Solana—with **one signature**.

---

## 🎨 Design Philosophy

**Visual Identity:**
- Dark-mode first with deep charcoal backgrounds (#0A0A0F)
- Glassmorphism cards with subtle blur and gradient borders
- Soft purple/blue accent gradients for trust signaling
- Premium typography with Inter/SF Pro-like fonts
- Generous whitespace for calm, confident feel

**Micro-interactions:**
- Smooth 300ms transitions on all state changes
- Skeleton loaders during async operations
- Subtle glow effects on focus states
- Progress timeline with animated checkmarks
- Toast notifications with slide-in animations

---

## 🔐 Core Features

### 1. Wallet Connection Hub
- **Supported wallets:** MetaMask, Rabby (EVM), Phantom (Solana)
- Automatic network detection
- Balance display with live refresh
- Disconnect/switch wallet options
- Clear "Non-custodial" badge visible at all times

### 2. Send Configuration Panel
- **Source Network Selector:** Ethereum / Solana with chain icons
- **Asset Selector:** USDT, USDC, or native token with live balances
- **Recipient Manager (up to 5):**
  - Wallet address input with ENS/.sol domain resolution
  - Amount input with USD conversion preview
  - Destination network selector per recipient
  - Animated add/remove with smooth transitions
  - Address validation with visual feedback

### 3. Live Preview Panel
- Real-time total calculation
- Fee breakdown (in human terms: "Processing fee", "Network fee")
- Estimated completion time
- Route summary (hidden complexity, e.g., "Secure multi-step transfer")

### 4. Transaction Flow
- **Confirmation Modal:** Summary review with explicit "Sign & Send" CTA
- **Progress Timeline:**
  - Step 1: "Preparing secure route"
  - Step 2: "Awaiting your approval" (wallet popup)
  - Step 3: "Processing securely"
  - Step 4: "Distributing funds"
  - Step 5: "Complete" with confetti animation
- **Success Receipt:**
  - Transaction hashes per recipient
  - Explorer links (Solscan/Etherscan)
  - Download receipt option
- **Failure Recovery:**
  - Clear error explanation (human language)
  - "Funds are safe" reassurance
  - Retry or refund options

---

## 🛠 Technical Architecture

### Frontend Components
- **WalletProvider:** Unified context for EVM (ethers.js) + Solana adapters
- **NetworkContext:** Manages source/destination chain states
- **TransactionBuilder:** Constructs Squid Router transactions
- **ProgressTracker:** Real-time transaction status polling

### Backend (Supabase Edge Functions)
- **`/compute-route`:** Calculates optimal multi-recipient route via Squid Router API
- **`/estimate-fees`:** Returns transparent fee breakdown
- **`/transaction-status`:** Polls cross-chain execution status
- **`/validate-addresses`:** Validates addresses across all supported chains

### Squid Router Integration
- API integration for route computation
- Support for Solana ↔ EVM transfers
- Destination gas abstraction
- Encoded contract call payloads for multi-recipient distribution

### Smart Contract Architecture (Design Specs)
- **MultiSendReceiver.sol** (EVM):
  - Receive bridged funds
  - Distribute to up to 5 recipients
  - ERC20 + native token support
  - Reentrancy guard (OpenZeppelin)
  - Emergency fund recovery by original sender
  - Non-upgradeable, minimal attack surface
- **Deployment targets:** Ethereum (for EVM smart contracts)
- **Solana program:** Native multi-send instruction

---

## 📱 Page Structure

### Landing/Home Page
- Hero with value proposition
- "Connect Wallet" CTA
- Trust indicators (Non-custodial, Audited, Secure)

### Send Dashboard (Main Interface)
- Left panel: Source configuration
- Center panel: Recipient list with destination networks
- Right panel: Fee summary & action button

### Transaction Status Page
- Full-screen progress timeline
- Live status updates
- Receipt/explorer links on completion

### History Page (Future Enhancement)
- Past transactions
- Filter by status/network
- Re-send functionality

---

## ✅ Security & Trust Features

- "Fully Non-Custodial" badge prominently displayed
- "You sign every transaction" messaging
- Clear fee transparency before confirmation
- Explorer links for verification
- No jargon—never mentions bridge, swap, or gas
- Graceful error handling with "Funds are safe" messaging

---

## 🚀 Deliverables

1. **Complete React UI** with all components
2. **Wallet integration** (MetaMask, Rabby, Phantom)
3. **Squid Router API** integration via Edge Functions
4. **Multi-send smart contract Solidity code** (ready to deploy)
5. **Transaction status tracking**
6. **Dark mode, glassmorphism design system**
7. **Full animation suite** (Framer Motion-style with Tailwind)
8. **Error handling** with user-friendly messaging

---

This will be a premium, fundable, production-ready application that makes multi-network transfers feel as simple as sending an email.

