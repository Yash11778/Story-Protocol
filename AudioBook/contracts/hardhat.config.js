require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-verify");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.26",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Story Protocol Odyssey Testnet
    odyssey: {
      url: process.env.STORY_PROTOCOL_RPC_URL || "https://odyssey.storyrpc.io",
      chainId: 1516,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      timeout: 120000,
      gasPrice: "auto",
    },
    // Local development
    hardhat: {
      chainId: 31337,
    },
  },
  etherscan: {
    apiKey: {
      odyssey: process.env.EXPLORER_API_KEY || "not-needed",
    },
    customChains: [
      {
        network: "odyssey",
        chainId: 1516,
        urls: {
          apiURL: "https://odyssey-explorer.storyscan.app/api",
          browserURL: "https://odyssey-explorer.storyscan.app",
        },
      },
    ],
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};
