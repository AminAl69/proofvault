# ProofVault

ProofVault records a document fingerprint on the blockchain. Anyone with a copy
can check whether its exact bytes match a registered fingerprint. The file stays
in the browser. A match shows the registering wallet and timestamp. It does not
prove the wallet holder’s identity.

## Architecture

```mermaid
flowchart TD
  A["Select a file in React"] --> B["Compute Keccak-256 hash"]
  B --> C["Look up the hash over RPC"]
  B --> D["Approve registration with MetaMask"]
  C --> E["ProofVault contract"]
  D --> E
  E --> F["Show recent registration events"]
```

## Run locally

Use Node.js 22.12 or newer. In the repository root, run:

```powershell
npm ci
npm test
npm run node
```

Keep the node running. Open another PowerShell terminal in the repository root:

```powershell
npx hardhat run scripts/deploy.js --network localhost
cd frontend
Copy-Item .env.example .env.local
```

Copy the printed contract address and deployment block into `.env.local`.
Then start the frontend:

```powershell
npm install
npm run dev
```

For registration, connect MetaMask to the local Hardhat network at
`http://127.0.0.1:8545` with chain ID `31337` and use a local development account.
Register a sample file, verify the same file, then verify a modified copy.
Verification works without connecting a wallet.

## Sepolia and hosting

Set `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY`, and `ETHERSCAN_API_KEY` in your local
shell environment. Keep private keys out of Git and the frontend.

```powershell
npx hardhat run scripts/deploy.js --network sepolia
npx hardhat verify --network sepolia <DEPLOYED_ADDRESS>
```

On Vercel or Netlify, set the root directory to `frontend`, the build command to
`npm run build`, and the output directory to `dist`. Set `VITE_CHAIN_ID` to
`11155111` and provide `VITE_RPC_URL`, `VITE_CONTRACT_ADDRESS`, and
`VITE_DEPLOYMENT_BLOCK`. Use a browser-accessible RPC URL.

- Verified Sepolia contract address — pending
- Live demo URL — pending
