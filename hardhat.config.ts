import * as dotenv from "dotenv";
import { HardhatUserConfig } from "hardhat/config";

import "@nomicfoundation/hardhat-chai-matchers";
import "@nomicfoundation/hardhat-toolbox";
import "@nomiclabs/hardhat-ethers";
import "@nomiclabs/hardhat-etherscan";
import "@openzeppelin/hardhat-upgrades";
import "@typechain/hardhat";

import "hardhat-deploy";
import "hardhat-gas-reporter";
import "solidity-coverage";
import "solidity-docgen";
import "hardhat-contract-sizer";
dotenv.config();

const config: HardhatUserConfig = {
  gasReporter: {
    enabled: false
  },
  solidity: {
    compilers: [
      {
        version: "0.8.20", settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "istanbul"
        },
      },
      {
        version: "0.8.13", settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "istanbul"
        },
      },
      {
        version: "0.4.18", settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "istanbul"
        },
      },
      {
        version: "0.6.6", settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "istanbul"
        },
      },
      {
        version: "0.5.16", settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "istanbul"
        },
      },
      {
        version: "0.6.12", settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "istanbul"
        },
      },
    ]
  },
  networks: {
    hardhat: {
      // allowUnlimitedContractSize: true,
      loggingEnabled: false,
      saveDeployments: false,
      live: false,
    },
    bobamainnet: {
      url: "https://mainnet.boba.network",
      chainId: 288,
      live: true,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY}`] : [],
    },
    bobatestnet: {
      url: "https://goerli.boba.network",
      chainId: 2888,
      live: true,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY}`] : [],
    },
    sepolia: {
      url: "https://eth-sepolia-public.unifra.io",
      chainId: 11155111,
      live: true,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY}`] : [],
    },
    boba_sepolia: {
      url: "https://sepolia.boba.network",
      chainId: 28882,
      live: true,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY}`] : [],
    },
    // bobamainnet_test: {
    //   url: "https://virtual.boba-ethereum.rpc.tenderly.co/9eba8453-8c9a-42d1-a859-0ee2e30ed7a1", // "http://127.0.0.1:8545/", //
    //   chainId: 288,
    //   saveDeployments: false,
    //   live: true,
    //   accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY}`] : [],
    // },
    bobamainnet_test: {
      url: "https://virtual.arbitrum.rpc.tenderly.co/77e18baa-6636-452c-aceb-b32cd6d3cff2", // "http://127.0.0.1:8545/", //
      saveDeployments: false,
      live: true,
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [`0x${process.env.DEPLOYER_PRIVATE_KEY}`] : [],
    },
    // bobamainnet_test: {
    //   url: "http://127.0.0.1:8545/", //
    //   saveDeployments: false,
    //   live: true
    // },
  },
  // Hardhat deploy
  namedAccounts: {
    deployer: 0,
    acc1: 1,
    acc2: 2,
    proxyAdmin: 3,
    acc3: 4,
    SwapRouter: 5
  },
  mocha: {
    timeout: 2000000,
  },
}

export default config;