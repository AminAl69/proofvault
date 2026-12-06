const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProofVault registration events", function () {
  it("emits the file hash, registering wallet and recorded timestamp", async function () {
    const [, issuer] = await ethers.getSigners();
    const vault = await ethers.deployContract("ProofVault");
    const hash = ethers.id("sample-certificate");

    const transaction = await vault.connect(issuer).registerDocument(hash);
    const receipt = await transaction.wait();
    const block = await receipt.getBlock();

    await expect(transaction)
      .to.emit(vault, "DocumentRegistered")
      .withArgs(hash, issuer.address, BigInt(block.timestamp));

    const record = await vault.getDocument(hash);
    expect(record.owner).to.equal(issuer.address);
    expect(record.timestamp).to.equal(BigInt(block.timestamp));
  });

  it("keeps the original record when a second wallet submits the same hash", async function () {
    const [issuer, otherWallet] = await ethers.getSigners();
    const vault = await ethers.deployContract("ProofVault");
    const hash = ethers.id("sample-certificate");

    await (await vault.connect(issuer).registerDocument(hash)).wait();

    await expect(vault.connect(otherWallet).registerDocument(hash))
      .to.be.revertedWith("Document already registered");

    expect((await vault.getDocument(hash)).owner).to.equal(issuer.address);
  });
});
