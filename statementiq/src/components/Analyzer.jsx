import { useState, useCallback, useRef, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { analyzeFile, analyzeText } from '../parsers/index.js';
import { Disclaimer } from './common.jsx';

// Dashboards pull in recharts (~heavy). They only render after a document is
// analyzed, so load them on demand to keep the initial page bundle lean.
const BankDashboard = lazy(() => import('./BankDashboard.jsx'));
const PaystubDashboard = lazy(() => import('./PaystubDashboard.jsx'));

// mode: 'auto' | 'bank' | 'paystub'
export default function Analyzer({ mode = 'auto' }) {
  const [state, setState] = useState('idle'); // idle | working | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const inputRef = useRef(null);

  const run = useCallback(
    async (fn) => {
      setState('working');
      setError('');
      try {
        const data = await fn();
        if (!data || (data.docType === 'bank' && data.transactions.length === 0)) {
          throw new Error('No transactions could be read. Try a CSV export or paste the text directly.');
        }
        setResult(data);
        setState('done');
      } catch (e) {
        setError(e.message || 'Something went wrong reading that file.');
        setState('error');
      }
    },
    []
  );

  const onFiles = useCallback(
    (files) => {
      const file = files?.[0];
      if (!file) return;
      if (state === 'working') return; // ignore while a parse is in flight
      const ok = /\.(pdf|csv)$/i.test(file.name) || ['application/pdf', 'text/csv'].includes(file.type);
      if (!ok) {
        setError('Please choose a PDF or CSV file.');
        setState('error');
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setError('That file is over 20 MB. Try exporting a single statement period.');
        setState('error');
        return;
      }
      run(() => analyzeFile(file, mode));
    },
    [mode, run, state]
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    onFiles(e.dataTransfer.files);
  };

  const reset = () => {
    setState('idle');
    setResult(null);
    setError('');
    setPasteText('');
    setShowPaste(false);
  };

  if (state === 'done' && result) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ margin: 0 }}>
            {result.docType === 'paystub' ? 'Paystub breakdown' : 'Statement analysis'}
          </h2>
          <button className="btn btn-ghost" onClick={reset}>Analyze another</button>
        </div>
        <Disclaimer compact />
        <Suspense
          fallback={
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <span className="spinner" aria-hidden="true" />
              <p className="muted" style={{ marginTop: '0.5rem' }}>Building your dashboard…</p>
            </div>
          }
        >
          {result.docType === 'paystub' ? <PaystubDashboard data={result} /> : <BankDashboard data={result} />}
        </Suspense>
      </div>
    );
  }

  return (
    <div>
      <div
        className="dropzone"
        role="button"
        tabIndex={state === 'working' ? -1 : 0}
        aria-label="Upload a PDF or CSV statement"
        aria-busy={state === 'working'}
        aria-disabled={state === 'working'}
        onClick={() => state !== 'working' && inputRef.current?.click()}
        onKeyDown={(e) =>
          state !== 'working' && (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()
        }
        onDragOver={(e) => { e.preventDefault(); if (state !== 'working') setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        data-dragging={dragging ? 'true' : 'false'}
        data-busy={state === 'working' ? 'true' : 'false'}
      >
        {state === 'working' ? (
          <>
            <span className="spinner" aria-hidden="true" />
            <p style={{ margin: '0.5rem 0 0', fontWeight: 600 }}>Reading your document…</p>
            <p className="muted" style={{ margin: '0.3rem 0 0', fontSize: '0.9rem' }}>
              This happens entirely in your browser.
            </p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }} aria-hidden="true">⬆</div>
            <p style={{ margin: 0, fontWeight: 600 }}>Drop a PDF or CSV here, or click to choose</p>
            <p className="muted" style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              {mode === 'bank' ? 'Bank statements' : mode === 'paystub' ? 'ADP paystubs' : 'Bank statements & ADP paystubs'} · max 20 MB
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.csv,application/pdf,text/csv"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = ''; // allow re-selecting the same file
          }}
          style={{ display: 'none' }}
        />
      </div>

      <div style={{ textAlign: 'center', margin: '0.9rem 0' }}>
        <button className="btn btn-ghost" onClick={() => setShowPaste((s) => !s)}>
          {showPaste ? 'Hide paste option' : 'Or paste statement text instead'}
        </button>
      </div>

      {showPaste && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <label htmlFor="paste" style={{ fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
            Paste your statement or paystub text
          </label>
          <textarea
            id="paste"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={8}
            placeholder={'06/02  NETFLIX.COM  -15.99\n06/03  STARBUCKS  -6.75\n…'}
            style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', resize: 'vertical' }}
          />
          <div style={{ marginTop: '0.75rem' }}>
            <button
              className="btn"
              disabled={!pasteText.trim() || state === 'working'}
              onClick={() => run(() => Promise.resolve(analyzeText(pasteText, mode)))}
            >
              Analyze pasted text
            </button>
          </div>
        </div>
      )}

      {state === 'error' && (
        <div className="card" role="alert" style={{ borderLeft: '3px solid var(--danger)', marginBottom: '1rem' }}>
          <strong>Couldn’t read that.</strong>
          <p className="muted" style={{ margin: '0.3rem 0 0' }}>{error}</p>
        </div>
      )}

      <PrivacyNote />
    </div>
  );
}

function PrivacyNote() {
  return (
    <div className="card" style={{ background: 'var(--surface-2)', borderLeft: '3px solid var(--ok)' }}>
      <strong>🔒 Your files never leave your browser.</strong>
      <p className="muted" style={{ margin: '0.4rem 0 0', fontSize: '0.92rem' }}>
        PDFs and CSVs are read entirely on your device using in-browser parsing. Nothing is uploaded,
        stored, or logged on any server — close the tab and the data is gone. See our{' '}
        <Link to="/privacy-policy">Privacy Policy</Link> for the full data-handling model.
      </p>
    </div>
  );
}
