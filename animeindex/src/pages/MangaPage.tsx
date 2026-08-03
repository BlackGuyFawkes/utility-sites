import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getManga, slugify, type Manga } from '@/lib/api';

export default function MangaPage() {
  const { id } = useParams();
  const [manga, setManga] = useState<Manga | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setManga(null);
    getManga(id).then((r) => setManga(r.data)).catch(() => setError(true));
  }, [id]);

  if (error) return <div className="text-center py-16"><h1 className="text-2xl font-bold">Manga not found</h1><Link to="/" className="text-rose-500 underline">Back home</Link></div>;
  if (!manga) return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6">
        <img src={manga.images.jpg.large_image_url} alt={manga.title} className="w-56 rounded-2xl border shadow-lg mx-auto md:mx-0" />
        <div className="space-y-3 flex-1">
          <h1 className="text-3xl font-bold">{manga.title}</h1>
          <div className="flex flex-wrap gap-2 text-sm">
            {manga.score && <span className="rounded-full bg-amber-500/10 text-amber-500 px-3 py-1 font-medium">★ {manga.score.toFixed(2)}</span>}
            <span className="rounded-full border px-3 py-1">{manga.type ?? 'Manga'}</span>
            {manga.volumes && <span className="rounded-full border px-3 py-1">{manga.volumes} volumes</span>}
            {manga.chapters && <span className="rounded-full border px-3 py-1">{manga.chapters} chapters</span>}
            {manga.status && <span className="rounded-full border px-3 py-1">{manga.status}</span>}
          </div>
          {manga.published?.string && <p className="text-sm text-muted-foreground">Published: {manga.published.string}</p>}
          {manga.genres && (
            <div className="flex flex-wrap gap-2 pt-1">
              {manga.genres.map((g) => (
                <Link key={g.mal_id} to={`/genre/${g.mal_id}/${slugify(g.name)}`} className="rounded-full bg-muted px-3 py-1 text-xs hover:bg-rose-500 hover:text-white transition">{g.name}</Link>
              ))}
            </div>
          )}
        </div>
      </div>
      {manga.synopsis && (
        <section>
          <h2 className="text-xl font-semibold mb-2">Synopsis</h2>
          <p className="text-sm leading-relaxed text-muted-foreground max-w-4xl">{manga.synopsis}</p>
        </section>
      )}
    </div>
  );
}
