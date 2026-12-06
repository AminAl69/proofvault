require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.24",
  networks: process.env.SEPOLIA_RPC_URL && process.env.SEPOLIA_PRIVATE_KEY
    ? {
        sepolia: {
          url: process.env.SEPOLIA_RPC_URL,
          accounts: [process.env.SEPOLIA_PRIVATE_KEY],
        },
      }
    : {},
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || "",
  },
};
