// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Chain2048 - Encrypted 2048 Game DApp
/// @notice A FHEVM-based game where players submit encrypted scores and compete on a leaderboard
contract Chain2048 is ZamaEthereumConfig {
    // Player score storage: address => encrypted score
    mapping(address => euint32) private _playerScores;
    // Track whether a player's score has been initialized to avoid operating on an uninitialized handle
    mapping(address => bool) private _initialized;
    
    // Leaderboard: stores top N players' addresses
    address[] private _leaderboard;
    uint256 public constant MAX_LEADERBOARD_SIZE = 10;
    
    // Rewards: address => reward amount
    mapping(address => uint256) private _rewards;
    uint256 public constant REWARD_AMOUNT = 1000000000000000000; // 1 ETH (in wei)
    
    // Game period tracking
    uint256 public currentPeriodStart;
    uint256 public constant PERIOD_DURATION = 7 days; // Weekly leaderboard
    
    // Events
    event ScoreSubmitted(address indexed player, euint32 encryptedScore);
    event LeaderboardUpdated(address[] leaderboard);
    event RewardDistributed(address indexed player, uint256 amount);
    
    constructor() {
        currentPeriodStart = block.timestamp;
    }
    
    /// @notice Submit encrypted score for a player
    /// @param encryptedScore The encrypted score value
    /// @param inputProof The input proof for verification
    function submitScore(externalEuint32 encryptedScore, bytes calldata inputProof) external {
        euint32 score = FHE.fromExternal(encryptedScore, inputProof);
        
        // First submission: directly initialize without comparing against an uninitialized handle
        if (!_initialized[msg.sender]) {
            _playerScores[msg.sender] = score;
            _initialized[msg.sender] = true;

            // Grant permissions for decryption
            FHE.allowThis(_playerScores[msg.sender]);
            FHE.allow(_playerScores[msg.sender], msg.sender);

            emit ScoreSubmitted(msg.sender, _playerScores[msg.sender]);

            // Update leaderboard if needed
            _updateLeaderboard();
            return;
        }

        // Get current score (initialized)
        euint32 currentScore = _playerScores[msg.sender];

        // Compare and keep the maximum score
        ebool isNewScoreHigher = FHE.gt(score, currentScore);
        _playerScores[msg.sender] = FHE.select(isNewScoreHigher, score, currentScore);

        // Grant permissions for decryption
        FHE.allowThis(_playerScores[msg.sender]);
        FHE.allow(_playerScores[msg.sender], msg.sender);

        emit ScoreSubmitted(msg.sender, _playerScores[msg.sender]);

        // Update leaderboard if needed
        _updateLeaderboard();
    }
    
    /// @notice Get player's encrypted score
    /// @param player The player's address
    /// @return The encrypted score
    function getPlayerScore(address player) external view returns (euint32) {
        return _playerScores[player];
    }
    
    /// @notice Get current leaderboard (addresses only, no scores)
    /// @return Array of leaderboard addresses
    function getLeaderboard() external view returns (address[] memory) {
        return _leaderboard;
    }
    
    /// @notice Get reward amount for a player
    /// @param player The player's address
    /// @return The reward amount
    function getReward(address player) external view returns (uint256) {
        return _rewards[player];
    }
    
    /// @notice Check if a new period has started and reset if needed
    function checkAndResetPeriod() external {
        if (block.timestamp >= currentPeriodStart + PERIOD_DURATION) {
            // Reset leaderboard for new period
            delete _leaderboard;
            currentPeriodStart = block.timestamp;
        }
    }
    
    /// @notice Internal function to update leaderboard
    /// Simplified version: add player if not in leaderboard and leaderboard is not full
    /// The actual ranking is done off-chain by decrypting scores
    function _updateLeaderboard() internal {
        // Check if period needs reset
        if (block.timestamp >= currentPeriodStart + PERIOD_DURATION) {
            // Distribute rewards to current leaderboard
            _distributeRewards();
            // Reset for new period
            delete _leaderboard;
            currentPeriodStart = block.timestamp;
        }
        
        address currentPlayer = msg.sender;
        
        // Check if player is already in leaderboard
        bool alreadyInLeaderboard = false;
        for (uint256 i = 0; i < _leaderboard.length; i++) {
            if (_leaderboard[i] == currentPlayer) {
                alreadyInLeaderboard = true;
                break;
            }
        }
        
        // Add player if not in leaderboard and leaderboard is not full
        if (!alreadyInLeaderboard && _leaderboard.length < MAX_LEADERBOARD_SIZE) {
            _leaderboard.push(currentPlayer);
            emit LeaderboardUpdated(_leaderboard);
        }
    }
    
    /// @notice Distribute rewards to top players
    function _distributeRewards() internal {
        uint256 topPlayers = _leaderboard.length < 3 ? _leaderboard.length : 3;
        
        for (uint256 i = 0; i < topPlayers; i++) {
            address player = _leaderboard[i];
            _rewards[player] += REWARD_AMOUNT;
            emit RewardDistributed(player, REWARD_AMOUNT);
        }
    }
    
    /// @notice Claim rewards (simplified - in production, use proper withdrawal pattern)
    function claimReward() external {
        uint256 reward = _rewards[msg.sender];
        require(reward > 0, "No reward to claim");
        
        _rewards[msg.sender] = 0;
        // In production, transfer tokens here
        // payable(msg.sender).transfer(reward);
    }
}

