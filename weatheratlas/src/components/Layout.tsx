import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Moon, Sun, CloudSun, Search } from 'lucide-react';
import { geocode, type GeoPlace } from '@/lib/api';

export function useUnits() {
  const [units, setUnits] = useState<'metric' | 'imperial'>(
    (localStorage.getItem('units') as 'metric' | 'imperial') || 'metric'
  );
  const toggle = () => {
    const next = units === 'metric' ? 'imperial' : 'metric';
    localStorage.setItem('units', next);
    setUnits(next);
  };
  return { units, toggle };
}

export function Temp({ c, units }: { c: number; units: 'metric' | 'imperial' }) {
  if (Number.isNaN(c)) return <span>—</span>;
  return <span>{Math.round(c)}°{units === 'metric' ? 'C' : 'F'}</span>;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<GeoPlace[]>([]);
  const navigate = useNavigate();
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      geocode(q).then(setHits).catch(() => setHits([]));
    }, 300);
  }, [q]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <CloudSun className="h-6 w-6 text-sky-500" />
            <span>Weather<span className="text-sky-500">Atlas</span></span>
          </Link>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search any city or town…"
              className="w-full rounded-full border bg-muted/50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500"
            />
            {hits.length > 0 && (
              <div className="absolute top-full mt-1 w-full rounded-xl border bg-popover shadow-lg overflow-hidden z-50">
                {hits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => {
                      navigate(`/weather/${h.id}/${encodeURIComponent(h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`);
                      setQ(''); setHits([]);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-muted text-left text-sm"
                  >
                    <span className="font-medium">{h.name}</span>
                    <span className="text-xs text-muted-foreground">{[h.admin1, h.country].filter(Boolean).join(', ')}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => setDark(!dark)} className="ml-auto rounded-full border p-2 hover:bg-muted" aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground space-y-1">
        <p>Weather data by <a href="https://open-meteo.com" target="_blank" rel="noreferrer" className="underline">Open-Meteo.com</a> (CC-BY 4.0). Historical data from ERA5 reanalysis.</p>
        <p>Forecasts are estimates — always check official sources for severe weather decisions.</p>
      </footer>
    </div>
  );
}
