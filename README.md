# ProofVault

ProofVault records the Keccak-256 fingerprint of a document. Anyone with a copy can check whether its exact bytes match a registry entry. The current contract allows any wallet to register a new fingerprint and records the sender and block timestamp. A match establishes the existence of a registration. Issuer identity and ownership claims require separate evidence.

```mermaid
flowchart TD
  A["File selected in React"] --> B["Keccak-256 fingerprint"]
  B --> C["Ethers RPC lookup"]
  B --> D["Wallet approves registration"]
  C --> E["ProofVault smart contract"]
  D --> E
  E -->|Registration events| F["Recent activity"]
```

The file stays in the browser. The contract stores the hash, registering wallet, and timestamp. This implementation has no file storage integration. If the course requires IPFS, confirm that requirement and use a public sample file when demonstrating it.

## Local setup

Use Node.js 22.12 or newer. From the repository root, install contract dependencies and run the tests.

```powershell
npm ci
npx hardhat test
npx hardhat node
```

Leave the node running. In another terminal at the repository root, deploy the contract and start the frontend.

```powershell
npx hardhat run scripts/deploy.js --network localhost
cd frontend
Copy-Item .env.example .env.local
```

Paste the printed contract address and deployment block into `.env.local`. Restart Vite after changing environment values.

```powershell
npm install
npm run dev
```

For registration, connect a dedicated development wallet on chain ID 31337 with RPC URL `http://127.0.0.1:8545`. Use a Hardhat development account on that local chain. To test the flow, register a sample file, verify the same file, and verify a modified copy. Registry lookups do not require a wallet.

## Sepolia and website deployment

Set `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY`, and `ETHERSCAN_API_KEY` in the shell environment. Keep signing credentials out of frontend variables and Git.

```powershell
npx hardhat run scripts/deploy.js --network sepolia
npx hardhat verify --network sepolia <DEPLOYED_ADDRESS>
```

Set the hosting root directory to `frontend`, use the build command `npm run build`, and publish `dist`. Configure `VITE_CHAIN_ID=11155111`, `VITE_CONTRACT_ADDRESS`, `VITE_DEPLOYMENT_BLOCK`, and a browser-accessible `VITE_RPC_URL`. Vite exposes these frontend values to visitors. Use a provider that allows browser requests and limits log queries to at least 1,000 blocks.

Record the verified Sepolia address and live demo URL here after deployment. Each of the six team members should commit their own work to the shared repository.
