import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Moon, Sun, Search, Landmark } from 'lucide-react';
import { searchAnime, slugify } from '@/lib/api';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<{ id: number; title: string; img: string; score?: number }[]>([]);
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
      searchAnime(q).then((r) =>
        setHits(r.data.slice(0, 8).map((a) => ({ id: a.mal_id, title: a.title_english || a.title, img: a.images.jpg.image_url, score: a.score })))
      ).catch(() => setHits([]));
    }, 400);
  }, [q]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <Landmark className="h-6 w-6 text-rose-500" />
            <span>Anime<span className="text-rose-500">Index</span></span>
          </Link>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search anime…"
              className="w-full rounded-full border bg-muted/50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-500"
            />
            {hits.length > 0 && (
              <div className="absolute top-full mt-1 w-full rounded-xl border bg-popover shadow-lg overflow-hidden z-50">
                {hits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => { navigate(`/anime/${h.id}/${slugify(h.title)}`); setQ(''); setHits([]); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted text-left text-sm"
                  >
                    <img src={h.img} alt="" className="h-8 w-6 rounded object-cover" />
                    <span className="font-medium flex-1 truncate">{h.title}</span>
                    {h.score && <span className="text-xs text-amber-500">★ {h.score}</span>}
                  </button>
                ))}
                <button
                  onClick={() => { navigate(`/search/${encodeURIComponent(q)}`); setQ(''); setHits([]); }}
                  className="w-full px-4 py-2.5 text-sm text-rose-500 hover:bg-muted text-left border-t"
                >
                  See all results →
                </button>
              </div>
            )}
          </div>
          <nav className="hidden md:flex gap-4 text-sm">
            <Link to="/top" className="hover:text-rose-500">Top Anime</Link>
            <Link to="/seasonal" className="hover:text-rose-500">Seasonal</Link>
            <Link to="/manga" className="hover:text-rose-500">Manga</Link>
            <Link to="/characters" className="hover:text-rose-500">Characters</Link>
          </nav>
          <button onClick={() => setDark(!dark)} className="ml-auto rounded-full border p-2 hover:bg-muted" aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground space-y-1">
        <p>Data from <a href="https://jikan.moe" target="_blank" rel="noreferrer" className="underline">Jikan</a> / MyAnimeList. All titles belong to their respective creators and studios.</p>
        <p>Metadata and covers shown for informational purposes only.</p>
      </footer>
    </div>
  );
}
