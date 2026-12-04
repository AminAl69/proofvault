 // SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ProofVault {
    struct Document {
        address owner;
        uint256 timestamp;
        bool exists;
    }

    mapping(bytes32 => Document) private documents;

    event DocumentRegistered(
        bytes32 indexed documentHash,
        address indexed owner,
        uint256 timestamp
    );

    function registerDocument(bytes32 documentHash) external {
        require(documentHash != bytes32(0), "Invalid document hash");
        require(!documents[documentHash].exists, "Document already registered");

        documents[documentHash] = Document({
            owner: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        emit DocumentRegistered(
            documentHash,
            msg.sender,
            block.timestamp
        );
    }

    function verifyDocument(bytes32 documentHash)
        external
        view
        returns (bool)
    {
        return documents[documentHash].exists;
    }

    function getDocument(bytes32 documentHash)
        external
        view
        returns (address owner, uint256 timestamp, bool exists)
    {
        Document memory doc = documents[documentHash];
        return (doc.owner, doc.timestamp, doc.exists);
    }
}
