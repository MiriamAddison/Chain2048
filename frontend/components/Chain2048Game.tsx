"use client";

import { useState, useEffect } from "react";
import { Game2048 } from "./Game2048";
import { useChain2048 } from "@/hooks/useChain2048";

export function Chain2048Game() {
  const [currentScore, setCurrentScore] = useState(0);
  const [highestScore, setHighestScore] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  const {
    connectWallet,
    isWalletConnected,
    submitEncryptedScore,
    decryptScore,
    getLeaderboard,
    leaderboard,
    playerScore,
    isSubmitting,
    isDecrypting,
    message,
    fhevmStatus,
    contractAddress,
    walletAddress,
  } = useChain2048();

  useEffect(() => {
    setIsConnected(isWalletConnected);
  }, [isWalletConnected]);

  const handleScoreUpdate = (score: number) => {
    setCurrentScore(score);
    if (score > highestScore) {
      setHighestScore(score);
    }
  };

  const handleGameOver = async (score: number) => {
    setHighestScore(score);
    if (isConnected && score > 0) {
      await submitEncryptedScore(score);
    }
  };

  const handleSubmitScore = async () => {
    if (currentScore > 0 && isConnected) {
      await submitEncryptedScore(currentScore);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Connection & Status */}
      <div className="lg:col-span-1 space-y-6">
        {/* Connection Card */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 card-shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full gradient-blue flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800">Connection</h2>
          </div>
          {!isConnected ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-4">
                Connect your wallet to start playing and save your scores on the blockchain!
              </p>
              <button
                onClick={connectWallet}
                className="w-full gradient-blue text-white px-6 py-4 rounded-xl font-semibold hover:opacity-90 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                🔗 Connect Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 bg-green-50 border-2 border-green-300 rounded-xl p-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-green-700 font-semibold text-sm">Connected Successfully</span>
              </div>
            </div>
          )}
        </div>

        {/* System Status Card */}
        {isConnected && (
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 card-shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full gradient-gray flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-800">System Status</h2>
            </div>
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-600">FHEVM</span>
                  <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                    fhevmStatus === "Initialized" 
                      ? "bg-green-100 text-green-700" 
                      : "bg-orange-100 text-orange-700"
                  }`}>
                    {fhevmStatus || "Checking..."}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">Contract Address</div>
                <div className="font-mono text-xs text-gray-700 break-all leading-relaxed">
                  {contractAddress || "Not available"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Score Statistics Card */}
        {isConnected && (
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200 rounded-2xl p-6 card-shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full gradient-orange flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-800">Your Scores</h2>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-xl p-4 border-2 border-orange-200">
                <div className="text-sm text-gray-600 font-semibold mb-1">Current Score</div>
                <div className="text-3xl font-bold text-orange-600">{currentScore}</div>
              </div>
              <div className="bg-white rounded-xl p-4 border-2 border-orange-200">
                <div className="text-sm text-gray-600 font-semibold mb-1">Best Score</div>
                <div className="text-3xl font-bold text-orange-600">{highestScore}</div>
              </div>
              <button
                onClick={handleSubmitScore}
                disabled={isSubmitting || currentScore === 0}
                className="w-full gradient-orange text-white px-6 py-4 rounded-xl font-semibold hover:opacity-90 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isSubmitting ? "⏳ Submitting..." : "🚀 Submit Score to Chain"}
              </button>
              {message && (
                <div className="text-xs text-gray-700 bg-white rounded-lg p-3 border border-orange-200">
                  {message}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Center Column - Game */}
      <div className="lg:col-span-1">
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 card-shadow-lg sticky top-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800">Game Board</h2>
          </div>
          <Game2048 onGameOver={handleGameOver} onScoreUpdate={handleScoreUpdate} />
        </div>
      </div>

      {/* Right Column - Encrypted Data & Leaderboard */}
      <div className="lg:col-span-1 space-y-6">
        {/* Encrypted Score Card */}
        {isConnected && playerScore && (
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl p-6 card-shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full gradient-blue flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-800">Encrypted Score</h2>
            </div>
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
                <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">
                  🔐 Encrypted Handle
                </div>
                <div className="font-mono text-xs text-gray-700 break-all leading-relaxed bg-gray-50 p-3 rounded-lg">
                  {playerScore}
                </div>
              </div>
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <p className="text-xs text-blue-800 leading-relaxed">
                  Your score is encrypted on the blockchain. Click below to decrypt and verify your score.
                </p>
              </div>
              <button
                onClick={decryptScore}
                disabled={isDecrypting}
                className="w-full gradient-blue text-white px-6 py-4 rounded-xl font-semibold hover:opacity-90 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDecrypting ? "🔓 Decrypting..." : "🔓 Decrypt Score"}
              </button>
            </div>
          </div>
        )}

        {/* Leaderboard Card */}
        {isConnected && (
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 card-shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full gradient-gray flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-800">Leaderboard</h2>
            </div>
            <button
              onClick={getLeaderboard}
              className="w-full bg-gray-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-700 transition-all shadow-md mb-4"
            >
              🔄 Refresh Rankings
            </button>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {leaderboard.length > 0 ? (
                leaderboard.map((address, index) => (
                  <div 
                    key={address} 
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                      index === 0 
                        ? "bg-gradient-to-r from-yellow-50 to-orange-50 border-orange-300" 
                        : index === 1
                        ? "bg-gray-50 border-gray-300"
                        : index === 2
                        ? "bg-orange-50 border-orange-200"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        index === 0 
                          ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-white" 
                          : index === 1
                          ? "bg-gradient-to-br from-gray-300 to-gray-400 text-white"
                          : index === 2
                          ? "bg-gradient-to-br from-orange-300 to-orange-400 text-white"
                          : "bg-gray-300 text-gray-700"
                      }`}>
                        {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`}
                      </div>
                      <span className="font-mono text-xs text-gray-700 break-all">
                        {address.slice(0, 6)}...{address.slice(-4)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <svg className="w-16 h-16 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="font-semibold">No players yet</p>
                  <p className="text-sm mt-1">Be the first to join!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Information Card */}
        {!isConnected && (
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-2xl p-6 card-shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-800">How to Play</h2>
            </div>
            <div className="space-y-4 text-sm text-gray-700">
              <div className="flex gap-3">
                <span className="text-2xl">⌨️</span>
                <div>
                  <div className="font-semibold text-gray-800 mb-1">Use Arrow Keys</div>
                  <div className="text-gray-600">Move tiles up, down, left, or right</div>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <div className="font-semibold text-gray-800 mb-1">Goal: Reach 2048</div>
                  <div className="text-gray-600">Combine matching numbers to create larger tiles</div>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">🔐</span>
                <div>
                  <div className="font-semibold text-gray-800 mb-1">Encrypted Scores</div>
                  <div className="text-gray-600">Your scores are securely stored on blockchain with FHE encryption</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

