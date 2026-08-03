export default function AdSlot({ label = 'Advertisement' }) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT;
  const slot = import.meta.env.VITE_ADSENSE_SLOT;
  if (!client || !slot || client.includes('xxxxxxxx')) return null;
  return <aside className="ad-slot" aria-label={label}><span>{label}</span><ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" /></aside>;
}
