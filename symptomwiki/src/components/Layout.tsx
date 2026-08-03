import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Moon, Sun, Search, Pill, AlertTriangle } from 'lucide-react';

export function Disclaimer() {
  return (
    <div className="rounded-xl border border-amber-400/50 bg-amber-50 dark:bg-amber-950/30 p-4 flex gap-3 text-sm">
      <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
      <p className="text-muted-foreground">
        <strong className="text-foreground">Important:</strong> this site summarizes public FDA data.
        Reported side effects are <em>suspected</em> events — they do not prove a drug caused them.
        Never start, stop, or change a medication based on this site. Talk to your doctor or pharmacist.
      </p>
    </div>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <Pill className="h-6 w-6 text-teal-600" />
            <span>Symptom<span className="text-teal-600">Wiki</span></span>
          </Link>
          <form
            onSubmit={(e) => { e.preventDefault(); if (q.trim()) { navigate(`/search/${encodeURIComponent(q.trim())}`); setQ(''); } }}
            className="relative flex-1 max-w-md"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a drug name…"
              className="w-full rounded-full border bg-muted/50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </form>
          <nav className="hidden md:flex gap-4 text-sm">
            <Link to="/recalls" className="hover:text-teal-600">Recalls</Link>
            <Link to="/symptoms" className="hover:text-teal-600">Symptoms</Link>
          </nav>
          <button onClick={() => setDark(!dark)} className="ml-auto rounded-full border p-2 hover:bg-muted" aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 space-y-8">
        <Disclaimer />
        {children}
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground space-y-1">
        <p>All data from the <a href="https://open.fda.gov" target="_blank" rel="noreferrer" className="underline">openFDA</a> project of the U.S. Food and Drug Administration (public domain).</p>
        <p>SymptomWiki is not affiliated with the FDA. Not medical advice.</p>
      </footer>
    </div>
  );
}
