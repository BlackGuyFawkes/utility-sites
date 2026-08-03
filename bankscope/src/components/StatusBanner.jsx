export default function StatusBanner({ mode, message }) {
  if (!message) return null;
  return <div className={`status-banner ${mode || 'info'}`} role="status"><strong>{mode === 'error' ? 'Data unavailable' : mode === 'preview' ? 'Preview mode' : 'Data note'}</strong><span>{message}</span></div>;
}
