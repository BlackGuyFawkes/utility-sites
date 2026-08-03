import { useEffect } from 'react';

export default function AdSlot() {
  const client = import.meta.env.VITE_ADSENSE_CLIENT;
  const slot = import.meta.env.VITE_ADSENSE_SLOT;
  useEffect(() => {
    if (!client || !slot) return undefined;
    const id = 'adsense-script';
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      document.head.appendChild(script);
    }
    const render = () => {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* Ad blocker or script unavailable. */ }
    };
    if (script.dataset.loaded === 'true') render();
    else script.addEventListener('load', () => { script.dataset.loaded = 'true'; render(); }, { once: true });
    return undefined;
  }, [client, slot]);
  if (!client || !slot) return null;
  return <div className="ad-slot" aria-label="Advertisement"><ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" /></div>;
}
