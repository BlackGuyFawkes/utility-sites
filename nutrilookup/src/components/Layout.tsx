import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, Moon, Sun, Apple } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    if (/^\d{8,14}$/.test(term)) navigate(`/product/${term}`);
    else navigate(`/search/${encodeURIComponent(term)}`);
    setQ('');
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <Apple className="h-6 w-6 text-green-600" />
            <span>Nutri<span className="text-green-600">Lookup</span></span>
          </Link>
          <form onSubmit={onSearch} className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products or enter a barcode…"
                className="w-full rounded-full border bg-muted/50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>
          </form>
          <button
            onClick={() => setDark(!dark)}
            className="ml-auto rounded-full border p-2 hover:bg-muted"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground space-y-1">
        <p>
          Nutrition data from{' '}
          <a href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline">
            Open Food Facts
          </a>{' '}
          (ODbL license). Nutri-Score is a registered trademark of Santé Publique France.
        </p>
        <p>Values are per 100 g/100 ml unless noted. Always check the package label for allergen decisions.</p>
      </footer>
    </div>
  );
}
