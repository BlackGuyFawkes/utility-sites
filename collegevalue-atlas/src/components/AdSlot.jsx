import { useEffect } from 'react';
const client = import.meta.env.VITE_ADSENSE_CLIENT;
const slot = import.meta.env.VITE_ADSENSE_SLOT;

export default function AdSlot({ format = 'auto' }) {
  useEffect(() => {
    if (!client || !slot) return;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* Ad blockers can prevent initialization. */ }
  }, []);
  if (!client || !slot) return null;
  return <aside className="ad-wrap" aria-label="Advertisement"><span>Advertisement</span><ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={client} data-ad-slot={slot} data-ad-format={format} data-full-width-responsive="true" /></aside>;
}
