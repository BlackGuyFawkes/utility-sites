import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Moon, Sun, Zap, Search } from 'lucide-react';
import { searchCoins } from '@/lib/api';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<{ id: string; name: string; symbol: string; thumb: string }[]>([]);
  const navigate = useNavigate();
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    if (dark) document.documentElement.classList.add('dark');
  }, [dark]);

  useEffect(() => {
    if (!q.trim()) { setHits([]); return; }
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      searchCoins(q).then(setHits).catch(() => setHits([]));
    }, 350);
  }, [q]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <Zap className="h-6 w-6 text-amber-500" />
            <span>Crypto<span className="text-amber-500">Pulse</span></span>
          </Link>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search coins…"
              className="w-full rounded-full border bg-muted/50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
            />
            {hits.length > 0 && (
              <div className="absolute top-full mt-1 w-full rounded-xl border bg-popover shadow-lg overflow-hidden z-50">
                {hits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => { navigate(`/coin/${h.id}`); setQ(''); setHits([]); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted text-left text-sm"
                  >
                    <img src={h.thumb} alt="" className="h-5 w-5 rounded-full" />
                    <span className="font-medium">{h.name}</span>
                    <span className="text-muted-foreground uppercase text-xs">{h.symbol}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <nav className="hidden md:flex gap-4 text-sm">
            <Link to="/converter" className="hover:text-amber-500">Converter</Link>
          </nav>
          <button onClick={() => setDark(!dark)} className="ml-auto rounded-full border p-2 hover:bg-muted" aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground space-y-1">
        <p>Price data from <a href="https://www.coingecko.com" target="_blank" rel="noreferrer" className="underline">CoinGecko</a> and CryptoCompare. Prices cached ~60 seconds.</p>
        <p>Not financial advice. Crypto assets are volatile — do your own research.</p>
      </footer>
    </div>
  );
}
