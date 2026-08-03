import { Link } from 'react-router';
import { slugify, type Anime, type Manga, type Character } from '@/lib/api';

export function AnimeCard({ a }: { a: Anime }) {
  const title = a.title_english || a.title;
  return (
    <Link to={`/anime/${a.mal_id}/${slugify(title)}`} className="group rounded-xl overflow-hidden border bg-card hover:shadow-lg hover:border-rose-500/50 transition">
      <div className="aspect-[2/3] overflow-hidden bg-muted">
        <img src={a.images.jpg.large_image_url} alt={title} className="h-full w-full object-cover group-hover:scale-105 transition" loading="lazy" />
      </div>
      <div className="p-3">
        <p className="font-medium text-sm truncate">{title}</p>
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{a.type ?? '—'}{a.year ? ` · ${a.year}` : ''}</span>
          {a.score && <span className="text-amber-500">★ {a.score.toFixed(2)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function MangaCard({ m }: { m: Manga }) {
  return (
    <Link to={`/manga/${m.mal_id}/${slugify(m.title)}`} className="group rounded-xl overflow-hidden border bg-card hover:shadow-lg hover:border-rose-500/50 transition">
      <div className="aspect-[2/3] overflow-hidden bg-muted">
        <img src={m.images.jpg.large_image_url} alt={m.title} className="h-full w-full object-cover group-hover:scale-105 transition" loading="lazy" />
      </div>
      <div className="p-3">
        <p className="font-medium text-sm truncate">{m.title}</p>
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{m.type ?? 'Manga'}</span>
          {m.score && <span className="text-amber-500">★ {m.score.toFixed(2)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function CharacterCard({ c }: { c: Character }) {
  return (
    <Link to={`/character/${c.mal_id}/${slugify(c.name)}`} className="group rounded-xl overflow-hidden border bg-card hover:shadow-lg hover:border-rose-500/50 transition">
      <div className="aspect-[2/3] overflow-hidden bg-muted">
        <img src={c.images.jpg.image_url} alt={c.name} className="h-full w-full object-cover group-hover:scale-105 transition" loading="lazy" />
      </div>
      <div className="p-3">
        <p className="font-medium text-sm truncate">{c.name}</p>
        {c.favorites !== undefined && <p className="text-xs text-muted-foreground mt-1">♥ {c.favorites.toLocaleString()} favorites</p>}
      </div>
    </Link>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">{children}</div>;
}

export function Pager({ page, last, onPage }: { page: number; last: number; onPage: (p: number) => void }) {
  if (last <= 1) return null;
  return (
    <div className="flex justify-center gap-3 pt-6">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-full border px-4 py-2 text-sm disabled:opacity-40 hover:bg-muted">← Previous</button>
      <span className="py-2 text-sm text-muted-foreground">Page {page} of {last}</span>
      <button disabled={page >= last} onClick={() => onPage(page + 1)} className="rounded-full border px-4 py-2 text-sm disabled:opacity-40 hover:bg-muted">Next →</button>
    </div>
  );
}

export function SkeletonGrid({ n = 12 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {Array.from({ length: n }).map((_, i) => <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />)}
    </div>
  );
}
