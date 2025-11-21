"use client";

import { useState, useCallback, useEffect } from "react";
import { ethers } from "ethers";

// Simplified FHEVM instance type (you'll need to implement proper FHEVM integration)
interface FhevmInstance {
  createEncryptedInput: (contractAddress: string, userAddress: string) => {
    add32: (value: number) => void;
    encrypt: () => Promise<{
      handles: string[];
      inputProof: string;
    }>;
  };
  userDecrypt: (
    handles: Array<{ handle: string; contractAddress: string }>,
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, bigint>>;
  generateKeypair: () => { publicKey: string; privateKey: string };
  createEIP712: (
    publicKey: string,
    contractAddresses: string[],
    startTimestamp: number,
    durationDays: number
  ) => any;
}

import { Chain2048ABI } from "@/abi/Chain2048ABI";
import { Chain2048Addresses } from "@/abi/Chain2048Addresses";

// Contract ABI
const CHAIN2048_ABI = Chain2048ABI;

// Contract address (will be set after deployment)
const getContractAddress = (chainId: number | undefined): string => {
  if (!chainId) return "";
  const addressEntry = Chain2048Addresses[chainId.toString() as keyof typeof Chain2048Addresses];
  return addressEntry?.address || process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
};

export function useChain2048() {
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [account, setAccount] = useState<string>("");
  const [fhevmInstance, setFhevmInstance] = useState<FhevmInstance | null>(null);
  const [playerScore, setPlayerScore] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [message, setMessage] = useState("");
  const [chainId, setChainId] = useState<number | undefined>(undefined);

  // Initialize FHEVM (simplified - you'll need proper initialization)
  useEffect(() => {
    const initFHEVM = async () => {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        try {
          // Load FHEVM SDK from CDN
          if (!(window as any).relayerSDK) {
            const script = document.createElement("script");
            script.src = "https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs";
            script.type = "text/javascript";
            document.head.appendChild(script);
            await new Promise((resolve) => {
              script.onload = resolve;
            });
          }

          // Initialize SDK
          await (window as any).relayerSDK.initSDK();

          // Create instance (you'll need proper config)
          const config = {
            ...(window as any).relayerSDK.SepoliaConfig,
            network: (window as any).ethereum,
          };
          const instance = await (window as any).relayerSDK.createInstance(config);
          setFhevmInstance(instance);
        } catch (error) {
          console.error("FHEVM initialization error:", error);
          setMessage("FHEVM initialization failed");
        }
      }
    };

    initFHEVM();
  }, []);

  const connectWallet = useCallback(async () => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: "eth_requestAccounts",
        });
        const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
        const signerInstance = await browserProvider.getSigner();
        const network = await browserProvider.getNetwork();

        setProvider(browserProvider);
        setSigner(signerInstance);
        setAccount(accounts[0]);
        setChainId(Number(network.chainId));
        setIsWalletConnected(true);
        setMessage("Wallet connected successfully");
      } catch (error) {
        console.error("Wallet connection error:", error);
        setMessage("Failed to connect wallet");
      }
    } else {
      setMessage("Please install MetaMask");
    }
  }, []);

  const submitEncryptedScore = useCallback(
    async (score: number) => {
      const contractAddress = getContractAddress(chainId);
      if (!fhevmInstance || !signer || !contractAddress) {
        setMessage("FHEVM not initialized or contract not deployed");
        return;
      }

      setIsSubmitting(true);
      setMessage("Encrypting score...");

      try {
        const userAddress = await signer.getAddress();
        
        // Create contract instance with signer for proper msg.sender context
        const contract = new ethers.Contract(
          contractAddress,
          CHAIN2048_ABI,
          signer
        );

        // Create encrypted input using signer's address
        const input = fhevmInstance.createEncryptedInput(
          contractAddress,
          userAddress
        );
        input.add32(score);

        // Encrypt (this is CPU-intensive)
        await new Promise((resolve) => setTimeout(resolve, 100));
        const encrypted = await input.encrypt();

        setMessage("Submitting encrypted score to contract...");

        // Submit to contract using signer
        const tx = await contract.submitScore(
          encrypted.handles[0],
          encrypted.inputProof
        );

        setMessage(`Transaction sent: ${tx.hash}. Waiting for confirmation...`);

        await tx.wait();

        // Immediately refresh the player score handle after submission
        // This ensures we have the latest handle that was authorized in the contract
        setMessage("Refreshing encrypted score handle...");
        try {
          const latestHandle = await contract.getPlayerScore(userAddress);
          setPlayerScore(latestHandle);
          setMessage("Score submitted successfully! Handle refreshed.");
        } catch (error) {
          console.error("Failed to refresh handle after submission:", error);
          setMessage("Score submitted successfully! (Handle refresh failed)");
        }
        
        setIsSubmitting(false);
      } catch (error: any) {
        console.error("Score submission error:", error);
        setMessage(`Submission failed: ${error.message}`);
        setIsSubmitting(false);
      }
    },
    [fhevmInstance, signer, chainId]
  );

  const decryptScore = useCallback(async () => {
    const contractAddress = getContractAddress(chainId);
    if (!fhevmInstance || !signer || !contractAddress) {
      setMessage("Cannot decrypt: missing prerequisites");
      return;
    }

    setIsDecrypting(true);
    setMessage("Fetching latest encrypted score handle...");

    try {
      const userAddress = await signer.getAddress();
      
      // Always fetch the latest handle from contract before decrypting
      // This ensures we use the handle that was authorized in the contract
      const contract = new ethers.Contract(
        contractAddress,
        CHAIN2048_ABI,
        signer
      );
      
      const latestHandle = await contract.getPlayerScore(userAddress);
      
      if (!latestHandle || latestHandle === "0x0000000000000000000000000000000000000000000000000000000000000000") {
        setMessage("No encrypted score found. Please submit a score first.");
        setIsDecrypting(false);
        return;
      }
      
      // Update the cached handle
      setPlayerScore(latestHandle);
      
      setMessage("Decrypting score...");
      
      // Use synchronized timestamp for EIP712 and userDecrypt
      const currentTimestamp = Math.floor(Date.now() / 1000);
      
      // Generate keypair for decryption
      const { publicKey, privateKey } = fhevmInstance.generateKeypair();

      // Create EIP712 signature with synchronized timestamp
      const eip712 = fhevmInstance.createEIP712(
        publicKey,
        [contractAddress],
        currentTimestamp,
        365
      );

      const signature = await signer.signTypedData(
        eip712.domain,
        { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification },
        eip712.message
      );

      // Decrypt using the latest handle with synchronized timestamp
      const result = await fhevmInstance.userDecrypt(
        [{ handle: latestHandle, contractAddress: contractAddress }],
        privateKey,
        publicKey,
        signature,
        [contractAddress],
        userAddress,
        currentTimestamp,
        365
      );

      const decryptedScore = result[latestHandle];
      setMessage(`Your decrypted score: ${decryptedScore.toString()}`);
      setIsDecrypting(false);
    } catch (error: any) {
      console.error("Decryption error:", error);
      setMessage(`Decryption failed: ${error.message}`);
      setIsDecrypting(false);
    }
  }, [fhevmInstance, signer, chainId]);

  const getLeaderboard = useCallback(async () => {
    const contractAddress = getContractAddress(chainId);
    if (!signer || !contractAddress) {
      setMessage("Cannot fetch leaderboard: missing prerequisites");
      return;
    }

    try {
      // Use signer instead of provider for proper msg.sender context
      const contract = new ethers.Contract(
        contractAddress,
        CHAIN2048_ABI,
        signer
      );
      const board = await contract.getLeaderboard();
      setLeaderboard(board);
      setMessage("Leaderboard updated");
    } catch (error: any) {
      console.error("Leaderboard fetch error:", error);
      setMessage(`Failed to fetch leaderboard: ${error.message}`);
    }
  }, [signer, chainId]);

  // Fetch player score when connected
  useEffect(() => {
    const fetchPlayerScore = async () => {
      const contractAddress = getContractAddress(chainId);
      if (signer && account && contractAddress) {
        try {
          // Use signer instead of provider for proper msg.sender context
          const contract = new ethers.Contract(
            contractAddress,
            CHAIN2048_ABI,
            signer
          );
          const score = await contract.getPlayerScore(account);
          setPlayerScore(score);
        } catch (error) {
          console.error("Failed to fetch player score:", error);
        }
      }
    };

    fetchPlayerScore();
  }, [signer, account, chainId]);

  return {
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
    // Additional status information
    fhevmStatus: fhevmInstance ? "Initialized" : "Not Initialized",
    contractAddress: chainId ? getContractAddress(chainId) : "",
    walletAddress: account,
  };
}

