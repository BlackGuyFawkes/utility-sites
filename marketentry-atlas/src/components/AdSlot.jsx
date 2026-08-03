export default function AdSlot({ label = 'Advertisement' }) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT;
  if (!client) return null;
  return (
    <aside className="ad-slot" aria-label={label}>
      <span>{label}</span>
      {/* Insert the approved AdSense unit only after policy review and publisher approval. */}
    </aside>
  );
}
