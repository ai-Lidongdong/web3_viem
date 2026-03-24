import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import { defineConfig } from "hardhat/config";
import * as envEncConfig from "@chainlink/env-enc";
envEncConfig.config();

const  PRIVATE_KEY = process.env.PRIVATE_KEY;
console.log('--PRIVATE_KEY', PRIVATE_KEY);
const SEPOLIA_URL = process.env.SEPOLIA_URL;
const AMOY_RPC_URL = process.env.AMOY_RPC_URL;
export default defineConfig({
  plugins: [hardhatToolboxViemPlugin],
  solidity: {
    profiles: {
      default: {
        version: "0.8.28",
      },
      production: {
        version: "0.8.28",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545", // 本地节点默认端口
      chainId: 31337,
      accounts: ["0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"],
      mining: {
        auto: false, // 禁用自动挖矿
        interval: [100, 300] // 每100-300ms自动挖矿一次
      }
    },
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: SEPOLIA_URL!,
      accounts: [PRIVATE_KEY!],
    },
    amoy: {
      type: "http",
      url: AMOY_RPC_URL || "",
      accounts: [PRIVATE_KEY!],
    }
  },
});
