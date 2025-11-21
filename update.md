- backend/package.json — 依赖块调整（L10-L12）
  - 改前
    ```json
    "dependencies": {
      "@fhevm/solidity": "^0.8.0",
      "@zama-fhe/oracle-solidity": "^0.1.0"
    },
    ```
  - 改后

    ```10:12:backend/package.json
    "dependencies": {
      "@fhevm/solidity": "^0.9.1"
    },
    ```

- backend/package.json — 升级 @fhevm/hardhat-plugin（L14）
  - 改前
    ```json
    "@fhevm/hardhat-plugin": "^0.1.0",
    ```
  - 改后

    ```14:14:backend/package.json
    "@fhevm/hardhat-plugin": "^0.3.0-1",
    ```

- backend/package.json — 升级 @zama-fhe/relayer-sdk（L26）
  - 改前
    ```json
    "@zama-fhe/relayer-sdk": "^0.2.0",
    ```
  - 改后

    ```26:26:backend/package.json
    "@zama-fhe/relayer-sdk": "^0.3.0-5",
    ```

- backend/package.json — 移除 @fhevm/mock-utils（devDependencies）
  - 改前
    ```json
    "@fhevm/mock-utils": "0.1.0",
    ```
  - 改后
    已删除该行

- backend/contracts/Chain2048.sol — 配置导入替换（L5）
  - 改前
    ```solidity
    import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
    ```
  - 改后

    ```5:5:backend/contracts/Chain2048.sol
    import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
    ```

- backend/contracts/Chain2048.sol — 合约继承替换（L9）
  - 改前
    ```solidity
    contract Chain2048 is SepoliaConfig {
    ```
  - 改后

    ```9:9:backend/contracts/Chain2048.sol
    contract Chain2048 is ZamaEthereumConfig {
    ```

- frontend/package.json — 升级 @zama-fhe/relayer-sdk（L18）
  - 改前
    ```json
    "@zama-fhe/relayer-sdk": "0.2.0",
    ```
  - 改后

    ```18:18:frontend/package.json
    "@zama-fhe/relayer-sdk": "^0.3.0-5",
    ```

- frontend/package.json — 升级 @fhevm/mock-utils（L30）
  - 改前
    ```json
    "@fhevm/mock-utils": "0.1.0",
    ```
  - 改后

    ```30:30:frontend/package.json
    "@fhevm/mock-utils": "^0.3.0-1",
    ```

- frontend/fhevm/internal/constants.ts — SDK_CDN_URL 更新（L1-L2）
  - 改前
    ```ts
    export const SDK_CDN_URL =
      "https://cdn.zama.ai/relayer-sdk-js/0.2.0/relayer-sdk-js.umd.cjs";
    ```
  - 改后

    ```1:2:frontend/fhevm/internal/constants.ts
    export const SDK_CDN_URL =
      "https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs";
    ```

- frontend/fhevm/internal/constants.ts — 新增 SDK_LOCAL_URL（L3）
  - 改前
    无
  - 改后

    ```3:3:frontend/fhevm/internal/constants.ts
    export const SDK_LOCAL_URL = "/relayer-sdk-js.umd.cjs";
    ```

- frontend/next.config.ts — 开启 reactStrictMode（L14）
  - 改前
    无
  - 改后

    ```14:14:frontend/next.config.ts
      reactStrictMode: true,
    ```

- frontend/next.config.ts — 新增 headers() 以设置 COOP/COEP 与 wasm Content-Type（L15-L32）
  - 改前
    无
  - 改后

    ```15:32:frontend/next.config.ts
      async headers() {
        return [
          {
            source: "/:path*",
            headers: [
              { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
              { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
            ],
          },
          {
            source: "/:path*.wasm",
            headers: [
              { key: "Content-Type", value: "application/wasm" },
              { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
            ],
          },
        ];
      },
    ```

- frontend/fhevm/fhevmTypes.ts — 改造导入，支持新类型（L4）
  - 改前
    ```ts
    import type { DecryptedResults } from "@zama-fhe/relayer-sdk/bundle";
    ```
  - 改后

    ```4:4:frontend/fhevm/fhevmTypes.ts
    import type * as RelayerSDKBundle from "@zama-fhe/relayer-sdk/bundle";
    ```

- frontend/fhevm/fhevmTypes.ts — 调整导出类型列表（去掉 DecryptedResults）（L6）
  - 改前
    ```ts
    export type { FhevmInstance, FhevmInstanceConfig, HandleContractPair, DecryptedResults };
    ```
  - 改后

    ```6:6:frontend/fhevm/fhevmTypes.ts
    export type { FhevmInstance, FhevmInstanceConfig, HandleContractPair };
    ```

- frontend/fhevm/fhevmTypes.ts — 新增类型重命名与兼容别名（L8-L11）
  - 改前
    无
  - 改后

    ```8:11:frontend/fhevm/fhevmTypes.ts
    // v0.3.0 类型重命名：DecryptedResults -> UserDecryptResults
    export type UserDecryptResults = RelayerSDKBundle.UserDecryptResults;
    // 向后兼容别名
    export type DecryptedResults = UserDecryptResults;
    ```

- frontend/fhevm/internal/mock/fhevmMock.ts — ethers 导入添加 Contract（L9）
  - 改前
    ```ts
    import { JsonRpcProvider } from "ethers";
    ```
  - 改后

    ```9:9:frontend/fhevm/internal/mock/fhevmMock.ts
    import { JsonRpcProvider, Contract } from "ethers";
    ```

- frontend/fhevm/internal/mock/fhevmMock.ts — 动态查询 InputVerifier 的 EIP712 domain（L23-L33）
  - 改前
    无
  - 改后

    ```23:33:frontend/fhevm/internal/mock/fhevmMock.ts
      // 动态查询 InputVerifier 的 EIP712 domain，以确保 verifyingContractAddressInputVerification 正确
      const inputVerifierContract = new Contract(
        parameters.metadata.InputVerifierAddress,
        [
          "function eip712Domain() external view returns (bytes1, string, string, uint256, address, bytes32, uint256[])",
        ],
        provider
      );
      const domain = await inputVerifierContract.eip712Domain();
      const verifyingContractAddressInputVerification = domain[4] as `0x${string}`;
    ```

- frontend/fhevm/internal/mock/fhevmMock.ts — 更新 MockFhevmInstance.create 参数与新增第4参（L34-L51）
  - 改前
    ```ts
    const instance = await MockFhevmInstance.create(provider, provider, {
      aclContractAddress: parameters.metadata.ACLAddress,
      chainId: parameters.chainId,
      gatewayChainId: 55815,
      inputVerifierContractAddress: parameters.metadata.InputVerifierAddress,
      kmsContractAddress: parameters.metadata.KMSVerifierAddress,
      verifyingContractAddressDecryption:
        "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
      verifyingContractAddressInputVerification:
        "0x812b06e1CDCE800494b79fFE4f925A504a9A9810",
    });
    ```
  - 改后

    ```34:51:frontend/fhevm/internal/mock/fhevmMock.ts
      const instance = await MockFhevmInstance.create(
        provider,
        provider,
        {
          aclContractAddress: parameters.metadata.ACLAddress,
          chainId: parameters.chainId,
          gatewayChainId: parameters.chainId,
          inputVerifierContractAddress: parameters.metadata.InputVerifierAddress,
          kmsContractAddress: parameters.metadata.KMSVerifierAddress,
          verifyingContractAddressDecryption:
            "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
          verifyingContractAddressInputVerification,
        },
        {
          inputVerifierProperties: {},
          kmsVerifierProperties: {},
        }
      );
    ```

- frontend/fhevm/internal/mock/fhevmMock.ts — 返回值断言为 FhevmInstance（L52-L53）
  - 改前
    ```ts
    return instance;
    ```
  - 改后

    ```52:53:frontend/fhevm/internal/mock/fhevmMock.ts
      return instance as unknown as FhevmInstance;
    };
    ```

- frontend/fhevm/internal/RelayerSDKLoader.ts — 常量导入新增 SDK_LOCAL_URL（L2）
  - 改前
    ```ts
    import { SDK_CDN_URL } from "./constants";
    ```
  - 改后

    ```2:2:frontend/fhevm/internal/RelayerSDKLoader.ts
    import { SDK_CDN_URL, SDK_LOCAL_URL } from "./constants";
    ```

- frontend/fhevm/internal/RelayerSDKLoader.ts — 脚本加载逻辑改为“CDN→本地回退”（L54-L86）
  - 改前
    ```ts
    const script = document.createElement("script");
    script.src = SDK_CDN_URL;
    script.type = "text/javascript";
    script.async = true;

    script.onload = () => {
      if (!isFhevmWindowType(window, this._trace)) {
        reject(new Error(`RelayerSDKLoader: Relayer SDK script has been successfully loaded from ${SDK_CDN_URL}, however, the window.relayerSDK object is invalid.`));
      }
      resolve();
    };

    script.onerror = () => {
      reject(new Error(`RelayerSDKLoader: Failed to load Relayer SDK from ${SDK_CDN_URL}`));
    };

    document.head.appendChild(script);
    ```
  - 改后

    ```54:86:frontend/fhevm/internal/RelayerSDKLoader.ts
        const addScript = (src: string, onfail?: () => void) => {
          const s = document.createElement("script");
          s.src = src;
          s.type = "text/javascript";
          s.async = true;
          s.onload = () => {
            if (!isFhevmWindowType(window, this._trace)) {
              console.log("[RelayerSDKLoader] script onload FAILED...");
              reject(
                new Error(
                  `RelayerSDKLoader: Relayer SDK script has been loaded from ${src}, but window.relayerSDK is invalid.`
                )
              );
              return;
            }
            resolve();
          };
          s.onerror = () => {
            console.log(`[RelayerSDKLoader] script onerror for ${src}`);
            if (onfail) {
              onfail();
              return;
            }
            reject(
              new Error(`RelayerSDKLoader: Failed to load Relayer SDK from ${src}`)
            );
          };
          console.log(`[RelayerSDKLoader] add script to DOM: ${src}`);
          document.head.appendChild(s);
        };

        // Try CDN first, fallback to local copy in /public
        addScript(SDK_CDN_URL, () => addScript(SDK_LOCAL_URL));
    ```

- frontend/fhevm/internal/RelayerSDKLoader.ts — 允许 SepoliaConfig 或 ZamaEthereumConfig（L115-L121）
  - 改前
    ```ts
    if (!objHasProperty(o, "SepoliaConfig", "object", trace)) {
      return false;
    }
    ```
  - 改后

    ```115:121:frontend/fhevm/internal/RelayerSDKLoader.ts
      // Accept either SepoliaConfig (older) or ZamaEthereumConfig (newer)
      const hasSepolia = objHasProperty(o, "SepoliaConfig", "object", trace);
      const hasZamaEth = objHasProperty(o, "ZamaEthereumConfig", "object", trace);
      if (!hasSepolia && !hasZamaEth) {
        trace?.("RelayerSDKLoader: missing SepoliaConfig/ZamaEthereumConfig");
        return false;
      }
    ```

- frontend/hooks/useChain2048.tsx — SDK 脚本 URL 更新（L68）
  - 改前
    ```ts
    script.src = "https://cdn.zama.ai/relayer-sdk-js/0.2.0/relayer-sdk-js.umd.cjs";
    ```
  - 改后

    ```68:68:frontend/hooks/useChain2048.tsx
            script.src = "https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs";
    ```