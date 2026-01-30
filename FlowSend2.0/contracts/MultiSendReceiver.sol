// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MultiSendReceiver
 * @author CrossSend
 * @notice Non-custodial multi-recipient token distribution contract
 * @dev Receives bridged funds and distributes to up to 5 recipients
 * 
 * SECURITY FEATURES:
 * - Non-upgradeable (immutable deployment)
 * - Reentrancy protection via checks-effects-interactions pattern
 * - Emergency fund recovery by original sender
 * - Minimal attack surface
 * - No admin keys or privileged roles
 */

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract MultiSendReceiver is ReentrancyGuard {
    using SafeERC20 for IERC20;

    // ============ Constants ============

    /// @notice Maximum number of recipients per distribution
    uint256 public constant MAX_RECIPIENTS = 5;

    // ============ Events ============

    /// @notice Emitted when funds are distributed to recipients
    event FundsDistributed(
        bytes32 indexed transferId,
        address indexed token,
        address[] recipients,
        uint256[] amounts,
        uint256 timestamp
    );

    /// @notice Emitted when native tokens are distributed
    event NativeDistributed(
        bytes32 indexed transferId,
        address[] recipients,
        uint256[] amounts,
        uint256 timestamp
    );

    /// @notice Emitted when emergency recovery is executed
    event EmergencyRecovery(
        bytes32 indexed transferId,
        address indexed token,
        address indexed recoveryAddress,
        uint256 amount
    );

    // ============ Errors ============

    error InvalidRecipientsLength();
    error ArrayLengthMismatch();
    error ZeroAddress();
    error ZeroAmount();
    error InsufficientBalance();
    error TransferFailed();

    // ============ Structs ============

    /// @notice Distribution configuration
    struct Distribution {
        address[] recipients;
        uint256[] amounts;
    }

    // ============ State ============

    /// @notice Tracks pending distributions for emergency recovery
    /// @dev transferId => original sender address
    mapping(bytes32 => address) public pendingRecovery;

    // ============ Constructor ============

    constructor() {
        // Intentionally empty - no initialization needed
        // This contract has no owner or admin roles
    }

    // ============ External Functions ============

    /**
     * @notice Distributes ERC20 tokens to multiple recipients
     * @dev Called by bridge/aggregator with encoded distribution data
     * @param token The ERC20 token to distribute
     * @param recipients Array of recipient addresses (max 5)
     * @param amounts Array of amounts to send to each recipient
     * @param transferId Unique identifier for this transfer (from bridge)
     * @param originalSender The original sender for emergency recovery
     */
    function distributeERC20(
        address token,
        address[] calldata recipients,
        uint256[] calldata amounts,
        bytes32 transferId,
        address originalSender
    ) external nonReentrant {
        // Validations
        _validateDistribution(recipients, amounts);
        
        if (token == address(0)) revert ZeroAddress();
        if (originalSender == address(0)) revert ZeroAddress();

        // Calculate total amount needed
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            totalAmount += amounts[i];
        }

        // Check balance
        IERC20 tokenContract = IERC20(token);
        uint256 balance = tokenContract.balanceOf(address(this));
        if (balance < totalAmount) revert InsufficientBalance();

        // Store recovery info before distribution
        pendingRecovery[transferId] = originalSender;

        // Distribute to each recipient (checks-effects-interactions)
        for (uint256 i = 0; i < recipients.length; i++) {
            tokenContract.safeTransfer(recipients[i], amounts[i]);
        }

        // Clear recovery info after successful distribution
        delete pendingRecovery[transferId];

        emit FundsDistributed(
            transferId,
            token,
            recipients,
            amounts,
            block.timestamp
        );
    }

    /**
     * @notice Distributes native tokens (ETH/BNB) to multiple recipients
     * @dev Called by bridge/aggregator with encoded distribution data
     * @param recipients Array of recipient addresses (max 5)
     * @param amounts Array of amounts to send to each recipient
     * @param transferId Unique identifier for this transfer
     * @param originalSender The original sender for emergency recovery
     */
    function distributeNative(
        address[] calldata recipients,
        uint256[] calldata amounts,
        bytes32 transferId,
        address originalSender
    ) external payable nonReentrant {
        // Validations
        _validateDistribution(recipients, amounts);
        
        if (originalSender == address(0)) revert ZeroAddress();

        // Calculate total amount needed
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            totalAmount += amounts[i];
        }

        // Check balance (msg.value + any existing balance)
        if (address(this).balance < totalAmount) revert InsufficientBalance();

        // Store recovery info before distribution
        pendingRecovery[transferId] = originalSender;

        // Distribute to each recipient
        for (uint256 i = 0; i < recipients.length; i++) {
            (bool success, ) = recipients[i].call{value: amounts[i]}("");
            if (!success) revert TransferFailed();
        }

        // Clear recovery info after successful distribution
        delete pendingRecovery[transferId];

        emit NativeDistributed(
            transferId,
            recipients,
            amounts,
            block.timestamp
        );
    }

    /**
     * @notice Emergency recovery of stuck ERC20 tokens
     * @dev Only the original sender of a pending transfer can recover
     * @param token The ERC20 token to recover
     * @param transferId The transfer ID to recover
     */
    function emergencyRecoverERC20(
        address token,
        bytes32 transferId
    ) external nonReentrant {
        address recoveryAddress = pendingRecovery[transferId];
        if (recoveryAddress == address(0)) revert ZeroAddress();
        if (msg.sender != recoveryAddress) revert ZeroAddress(); // Only original sender

        IERC20 tokenContract = IERC20(token);
        uint256 balance = tokenContract.balanceOf(address(this));
        
        if (balance == 0) revert ZeroAmount();

        // Clear recovery before transfer
        delete pendingRecovery[transferId];

        tokenContract.safeTransfer(recoveryAddress, balance);

        emit EmergencyRecovery(transferId, token, recoveryAddress, balance);
    }

    /**
     * @notice Emergency recovery of stuck native tokens
     * @dev Only the original sender of a pending transfer can recover
     * @param transferId The transfer ID to recover
     */
    function emergencyRecoverNative(
        bytes32 transferId
    ) external nonReentrant {
        address recoveryAddress = pendingRecovery[transferId];
        if (recoveryAddress == address(0)) revert ZeroAddress();
        if (msg.sender != recoveryAddress) revert ZeroAddress(); // Only original sender

        uint256 balance = address(this).balance;
        if (balance == 0) revert ZeroAmount();

        // Clear recovery before transfer
        delete pendingRecovery[transferId];

        (bool success, ) = recoveryAddress.call{value: balance}("");
        if (!success) revert TransferFailed();

        emit EmergencyRecovery(transferId, address(0), recoveryAddress, balance);
    }

    // ============ Internal Functions ============

    /**
     * @dev Validates distribution parameters
     */
    function _validateDistribution(
        address[] calldata recipients,
        uint256[] calldata amounts
    ) internal pure {
        if (recipients.length == 0 || recipients.length > MAX_RECIPIENTS) {
            revert InvalidRecipientsLength();
        }
        if (recipients.length != amounts.length) {
            revert ArrayLengthMismatch();
        }
        
        for (uint256 i = 0; i < recipients.length; i++) {
            if (recipients[i] == address(0)) revert ZeroAddress();
            if (amounts[i] == 0) revert ZeroAmount();
        }
    }

    // ============ Receive ============

    /// @notice Allows contract to receive native tokens
    receive() external payable {}
}
