# CrossSend Smart Contracts

## Overview

This directory contains the smart contract architecture for CrossSend's non-custodial multi-recipient distribution system.

## Contracts

### MultiSendReceiver.sol

The core contract that receives bridged funds and distributes them to multiple recipients (up to 5) in a single transaction.

**Key Features:**
- Non-upgradeable (immutable deployment)
- Reentrancy protection via OpenZeppelin's ReentrancyGuard
- Emergency fund recovery by original sender
- Minimal attack surface
- No admin keys or privileged roles
- Supports both ERC20 tokens and native assets (ETH)

**Security Properties:**
1. **Non-Custodial**: Funds flow through the contract and are immediately distributed
2. **Recoverable**: If distribution fails, original sender can recover funds
3. **No Privileged Roles**: No owner, admin, or pause functionality
4. **Immutable**: Cannot be upgraded or modified after deployment

## Deployment Targets

- Ethereum Mainnet (for EVM smart contracts)

## Usage with Squid Router

The contract is designed to be called by Squid Router as a post-bridge hook:

1. User initiates multi-send from CrossSend UI
2. CrossSend backend computes optimal route via Squid API
3. Squid bridges funds to destination chain
4. Squid calls `distributeERC20` or `distributeNative` with encoded recipients
5. Contract distributes funds to all recipients

## Encoded Call Format

For Squid Router integration, the call is encoded as:

```solidity
abi.encodeWithSelector(
    MultiSendReceiver.distributeERC20.selector,
    tokenAddress,
    recipients,      // address[] - max 5
    amounts,         // uint256[] - corresponding amounts
    transferId,      // bytes32 - unique transfer ID from bridge
    originalSender   // address - for emergency recovery
);
```

## Security Considerations

1. **Reentrancy**: Protected via ReentrancyGuard on all external functions
2. **Integer Overflow**: Solidity 0.8+ has built-in overflow protection
3. **Access Control**: No privileged functions - fully permissionless
4. **Front-running**: Not applicable - distribution is deterministic
5. **Denial of Service**: Max 5 recipients limits gas consumption

## Audit Recommendations

Before mainnet deployment:
1. Professional security audit (Trail of Bits, OpenZeppelin, Consensys Diligence)
2. Formal verification of critical paths
3. Extensive testnet deployment and testing
4. Bug bounty program

## Testing

Run tests with Foundry:

```bash
forge test
```

## Deployment

Deploy with Foundry:

```bash
forge create --rpc-url $RPC_URL --private-key $PRIVATE_KEY contracts/MultiSendReceiver.sol:MultiSendReceiver
```

## License

MIT
