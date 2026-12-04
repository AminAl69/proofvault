
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProofVault", function () {
  let proofVault;
  let owner;
  let user;
  let documentHash;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    const ProofVault = await ethers.getContractFactory("ProofVault");
    proofVault = await ProofVault.deploy();

    documentHash = ethers.id("my-original-document");
  });

  it("Should register a document", async function () {
    await proofVault.registerDocument(documentHash);

    expect(await proofVault.verifyDocument(documentHash)).to.equal(true);
  });

  it("Should save the correct owner", async function () {
    await proofVault.registerDocument(documentHash);

    const document = await proofVault.getDocument(documentHash);

    expect(document.owner).to.equal(owner.address);
    expect(document.exists).to.equal(true);
    expect(document.timestamp).to.be.gt(0);
  });

  it("Should reject duplicate registration", async function () {
    await proofVault.registerDocument(documentHash);

    await expect(
      proofVault.registerDocument(documentHash)
    ).to.be.revertedWith("Document already registered");
  });

  it("Should reject an empty hash", async function () {
    await expect(
      proofVault.registerDocument(ethers.ZeroHash)
    ).to.be.revertedWith("Invalid document hash");
  });

  it("Should return false for an unknown document", async function () {
    const unknownHash = ethers.id("unknown-document");

    expect(await proofVault.verifyDocument(unknownHash)).to.equal(false);
  });

  it("Should allow another user to register a different document", async function () {
    const secondHash = ethers.id("second-document");

    await proofVault.connect(user).registerDocument(secondHash);

    const document = await proofVault.getDocument(secondHash);

    expect(document.owner).to.equal(user.address);
  });
});
