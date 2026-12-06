import {
  BrowserProvider,
  Contract,
  JsonRpcProvider,
  isAddress,
  keccak256,
} from 'ethers';

const env = import.meta.env;
const address = env.VITE_CONTRACT_ADDRESS;

export const chainId = BigInt(env.VITE_CHAIN_ID || 11155111);
export const network =
  chainId === 11155111n ? 'Sepolia' :
  chainId === 31337n ? 'Hardhat Local' : `Chain ${chainId}`;
export const configured = Boolean(env.VITE_RPC_URL && isAddress(address ?? ''));

const deploymentBlock = Number(env.VITE_DEPLOYMENT_BLOCK || 0);
const rpc = configured ? new JsonRpcProvider(env.VITE_RPC_URL) : null;
const abi = [
  'function registerDocument(bytes32 documentHash)',
  'function getDocument(bytes32 documentHash) view returns (address owner, uint256 timestamp, bool exists)',
  'event DocumentRegistered(bytes32 indexed documentHash, address indexed owner, uint256 timestamp)',
];

export async function readRegistry() {
  if (!rpc) throw new Error('Configure the registry address and RPC URL first.');

  if ((await rpc.getNetwork()).chainId !== chainId) {
    throw new Error(`The RPC URL must point to ${network}.`);
  }
  if (await rpc.getCode(address) === '0x') {
    throw new Error('No contract was found at the configured address.');
  }

  return new Contract(address, abi, rpc);
}

export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('Open this page in a browser with MetaMask or another injected wallet.');
  }

  const provider = new BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  return provider.getSigner();
}

export async function registerDocument(hash) {
  const registry = await readRegistry();
  const signer = await connectWallet();

  if ((await signer.provider.getNetwork()).chainId !== chainId) {
    throw new Error(`Switch your wallet to ${network} and try again.`);
  }

  return registry.connect(signer).registerDocument(hash);
}

export async function hashFile(file) {
  return keccak256(new Uint8Array(await file.arrayBuffer()));
}

export async function recentRegistrations() {
  const registry = await readRegistry();
  const latest = await rpc.getBlockNumber();
  const start = Math.max(deploymentBlock, latest - 999);
  if (start > latest) return [];

  const logs = await registry.queryFilter(
    registry.filters.DocumentRegistered(),
    start,
    latest,
  );

  return logs.reverse().slice(0, 8).map(log => ({
    hash: log.args.documentHash,
    owner: log.args.owner,
    timestamp: log.args.timestamp,
    tx: log.transactionHash,
  }));
}
