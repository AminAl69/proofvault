
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ProofVault {

    struct Document {
        address registeredBy;
        uint256 registeredAt;
        bool exists;
    }

    mapping(bytes32 => Document) private documents;

    event DocumentRegistered(
        bytes32 indexed documentHash,
        address indexed registeredBy,
        uint256 registeredAt
    );

    // Register a document hash
    function registerDocument(bytes32 documentHash) external {
        require(
            documentHash != bytes32(0),
            "Invalid document hash"
        );

        require(
            !documents[documentHash].exists,
            "Document already registered"
        );

        documents[documentHash] = Document({
            registeredBy: msg.sender,
            registeredAt: block.timestamp,
            exists: true
        });

        emit DocumentRegistered(
            documentHash,
            msg.sender,
            block.timestamp
        );
    }

    // Verify whether a document is registered
    function verifyDocument(
        bytes32 documentHash
    ) external view returns (bool) {
        return documents[documentHash].exists;
    }

    // Retrieve document information
    function getDocumentInfo(
        bytes32 documentHash
    )
        external
        view
        returns (
            address registeredBy,
            uint256 registeredAt,
            bool exists
        )
    {
        Document memory doc = documents[documentHash];

        return (
            doc.registeredBy,
            doc.registeredAt,
            doc.exists
        );
    }
}
