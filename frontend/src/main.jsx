import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { chainId, configured, connectWallet, hashFile, network, readRegistry, recentRegistrations, registerDocument } from './registry.js';
import './style.css';

const short = value => value.slice(0, 10) + '.' + value.slice(-6);
const date = timestamp => new Date(Number(timestamp) * 1000).toLocaleString();
const errorMessage = error => error.reason || error.shortMessage || error.message;

function App() {
  const [mode, setMode] = useState('verify');
  const [file, setFile] = useState(null);
  const [wallet, setWallet] = useState('');
  const [walletBusy, setWalletBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(null);
  const [historyError, setHistoryError] = useState('');
  const [walletError, setWalletError] = useState('');

  async function refresh() {
    setHistoryError('');
    try { setHistory(await recentRegistrations()); }
    catch (error) { setHistoryError(errorMessage(error)); }
  }

  useEffect(() => {
    if (configured) refresh();
    const update = accounts => setWallet(accounts[0] || '');
    window.ethereum?.on?.('accountsChanged', update);
    return () => window.ethereum?.removeListener?.('accountsChanged', update);
  }, []);

  async function connect() {
    setWalletError('');
    setWalletBusy(true);
    try { setWallet(await (await connectWallet()).getAddress()); }
    catch (error) { setWalletError(errorMessage(error)); }
    finally { setWalletBusy(false); }
  }

  async function submit(event) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setResult({ title: 'Computing fingerprint.' });
    let hash;
    try {
      hash = await hashFile(file);
      if (!configured) {
        setResult({ title: 'Document fingerprint calculated', detail: 'Configure a registry to check or record this fingerprint on-chain.', hash });
      } else if (mode === 'verify') {
        const record = await (await readRegistry()).getDocument(hash);
        setResult(record.exists
          ? { title: 'Matching registration found', detail: `Recorded by ${record.owner} on ${date(record.timestamp)}.`, hash, tone: 'success' }
          : { title: 'No matching registration', detail: 'This registry has no entry for these exact file bytes.', hash });
      } else {
        setResult({ title: 'Confirm the transaction in your wallet', hash });
        const transaction = await registerDocument(hash);
        setWallet(transaction.from);
        setResult({ title: 'Waiting for block confirmation.', hash, tx: transaction.hash });
        const receipt = await transaction.wait();
        setResult({ title: 'Document registered', hash, tx: receipt.hash, tone: 'success' });
        await refresh();
      }
    } catch (error) {
      setResult({ title: 'Could not complete the request', detail: errorMessage(error), hash, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return <>
    <header className="top"><div className="shell top-inner">
      <a className="brand" href="./"><span className="mark" aria-hidden="true">PV</span>ProofVault</a>
      <div className="wallet"><a href="./team.html">Team workspace</a><span className="network">{configured ? network : 'Local fingerprint mode'}</span>
      <button className="outline" onClick={connect} disabled={walletBusy}>{wallet ? short(wallet) : walletBusy ? 'Connecting.' : 'Connect wallet'}</button></div>
    </div></header>
    <main className="shell">
      {walletError && <p role="alert" className="notice error">{walletError}</p>}
      <section className="hero">
        <span className="eyebrow">DOCUMENT INTEGRITY REGISTRY</span>
        <h1>Check if a file matches<br className="desktop" /> a recorded fingerprint.</h1>
        <p>Register a document fingerprint on-chain or look up a registration. Your file stays in your browser.</p>
      </section>
      <div className="columns">
        <section className="card workbench" aria-label="Check a document">
          <div className="switch" aria-label="Action">
            {['verify', 'register'].map(action => <button key={action} aria-pressed={mode === action} disabled={busy} onClick={() => { setMode(action); setResult(null); }}>{action === 'verify' ? 'Verify document' : 'Register document'}</button>)}
          </div>
          <form onSubmit={submit}>
            <h2>{mode === 'verify' ? 'Verify a document' : 'Register a document'}</h2>
            <p>{mode === 'verify' ? 'Select a file to check its exact bytes against the registry.' : 'Select a file and approve the registration in your wallet.'}</p>
            <label className="file"><span>Document file</span>
              <input type="file" required disabled={busy} onChange={event => { setFile(event.target.files[0] || null); setResult(null); }} />
            </label>
            <button className="primary" disabled={!file || busy || (mode === 'register' && !configured)}>
              {busy ? 'Working.' : mode === 'register' ? 'Register fingerprint' : configured ? 'Check registry' : 'Compute fingerprint'}
            </button>
            {mode === 'register' && !configured && <p>Registration requires a configured contract and RPC endpoint.</p>}
          </form>
          {result && <div className={`notice ${result.tone || ''}`} role="status">
            <strong>{result.title}</strong>
            {result.detail && <p>{result.detail}</p>}
            {result.hash && <code>{result.hash}</code>}
            {result.tx && <p>{chainId === 11155111n ? <a href={`https://sepolia.etherscan.io/tx/${result.tx}`} target="_blank" rel="noreferrer">View transaction on Etherscan ?</a> : <code>{result.tx}</code>}</p>}
          </div>}
        </section>
        <aside className="card guide">
          <h2>How verification works</h2>
          <ol>
            <li><strong>Fingerprint the file</strong><p>Your browser computes a Keccak-256 hash of the exact file bytes.</p></li>
            <li><strong>Check the registry</strong><p>A match shows the registering wallet and block timestamp.</p></li>
            <li><strong>Interpret the match</strong><p>A match confirms those bytes were recorded. The registry has no issuer identity check.</p></li>
          </ol>
        </aside>
      </div>
      <section className="card activity">
        <div className="activity-head"><h2>Recent registrations</h2>{configured && <button className="outline" onClick={refresh}>Refresh</button>}</div>
        <p>{!configured ? 'Connect a registry to see on-chain activity.' : historyError || (!history ? 'Loading activity.' : history.length ? 'Latest events within the last 1,000 blocks.' : 'No registrations found in the last 1,000 blocks.')}</p>
        {history?.length > 0 && <ul>{history.map(record => <li key={record.tx}><code title={record.hash}>{short(record.hash)}</code><code title={record.owner}>{short(record.owner)}</code><time>{date(record.timestamp)}</time></li>)}</ul>}
      </section>
    </main>
    <footer className="shell">ProofVault � Alamin, Ausru, Ayon, Tuhin, Shopnil, and Kabir</footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
