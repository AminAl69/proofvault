const { ethers } = require("hardhat");

async function main() {
  const vault = await ethers.deployContract("ProofVault");
  await vault.waitForDeployment();
  const receipt = await vault.deploymentTransaction().wait();

  console.log("VITE_CONTRACT_ADDRESS=" + await vault.getAddress());
  console.log("VITE_DEPLOYMENT_BLOCK=" + receipt.blockNumber);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
