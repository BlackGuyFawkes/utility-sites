import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getAnime, getAnimeCharacters, getAnimeEpisodes, slugify, type Anime } from '@/lib/api';

interface Ep { mal_id: number; title: string; aired?: string; score?: number; filler: boolean; recap: boolean }
interface CharRow { character: { mal_id: number; name: string; images: { jpg: { image_url: string } } }; role: string; voice_actors: { person: { name: string }; language: string }[] }

export default function AnimePage() {
  const { id } = useParams();
  const [anime, setAnime] = useState<Anime | null>(null);
  const [eps, setEps] = useState<Ep[]>([]);
  const [chars, setChars] = useState<CharRow[]>([]);
  const [showAllEps, setShowAllEps] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setAnime(null); setEps([]); setChars([]);
    getAnime(id).then((r) => setAnime(r.data)).catch(() => setError(true));
    getAnimeEpisodes(id).then((r) => setEps(r.data)).catch(() => {});
    getAnimeCharacters(id).then((r) => setChars(r.data.slice(0, 12))).catch(() => {});
  }, [id]);

  if (error) return <div className="text-center py-16"><h1 className="text-2xl font-bold">Anime not found</h1><Link to="/" className="text-rose-500 underline">Back home</Link></div>;
  if (!anime) return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;

  const title = anime.title_english || anime.title;
  const visibleEps = showAllEps ? eps : eps.slice(0, 24);

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row gap-6">
        <img src={anime.images.jpg.large_image_url} alt={title} className="w-56 rounded-2xl border shadow-lg mx-auto md:mx-0" />
        <div className="space-y-3 flex-1">
          <h1 className="text-3xl font-bold">{title}</h1>
          {anime.title_japanese && <p className="text-muted-foreground">{anime.title_japanese}</p>}
          <div className="flex flex-wrap gap-2 text-sm">
            {anime.score && <span className="rounded-full bg-amber-500/10 text-amber-500 px-3 py-1 font-medium">★ {anime.score.toFixed(2)} ({anime.scored_by?.toLocaleString()} votes)</span>}
            {anime.rank && <span className="rounded-full border px-3 py-1">Rank #{anime.rank}</span>}
            <span className="rounded-full border px-3 py-1">{anime.type}{anime.episodes ? ` · ${anime.episodes} episodes` : ''}</span>
            {anime.status && <span className="rounded-full border px-3 py-1">{anime.status}</span>}
          </div>
          {anime.aired?.string && <p className="text-sm text-muted-foreground">Aired: {anime.aired.string}</p>}
          {anime.studios && anime.studios.length > 0 && <p className="text-sm text-muted-foreground">Studio: {anime.studios.map((s) => s.name).join(', ')}</p>}
          {anime.genres && (
            <div className="flex flex-wrap gap-2 pt-1">
              {anime.genres.map((g) => (
                <Link key={g.mal_id} to={`/genre/${g.mal_id}/${slugify(g.name)}`} className="rounded-full bg-muted px-3 py-1 text-xs hover:bg-rose-500 hover:text-white transition">{g.name}</Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {anime.synopsis && (
        <section>
          <h2 className="text-xl font-semibold mb-2">Synopsis</h2>
          <p className="text-sm leading-relaxed text-muted-foreground max-w-4xl">{anime.synopsis}</p>
        </section>
      )}

      {chars.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Characters & voice actors</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {chars.map((c) => (
              <Link key={c.character.mal_id} to={`/character/${c.character.mal_id}/${slugify(c.character.name)}`} className="rounded-xl border bg-card p-3 text-center hover:shadow-md hover:border-rose-500/50 transition">
                <img src={c.character.images.jpg.image_url} alt={c.character.name} className="h-24 w-24 rounded-full object-cover mx-auto" loading="lazy" />
                <p className="font-medium text-sm mt-2 truncate">{c.character.name}</p>
                <p className="text-xs text-muted-foreground">{c.role}</p>
                {c.voice_actors.find((v) => v.language === 'Japanese') && (
                  <p className="text-xs text-muted-foreground mt-1">CV: {c.voice_actors.find((v) => v.language === 'Japanese')!.person.name}</p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {eps.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Episodes ({eps.length})</h2>
          <div className="space-y-2">
            {visibleEps.map((e) => (
              <div key={e.mal_id} className="rounded-xl border px-4 py-3 flex items-center gap-4 text-sm">
                <span className="w-10 text-muted-foreground font-medium">#{e.mal_id}</span>
                <span className="flex-1 truncate">{e.title || `Episode ${e.mal_id}`}</span>
                {e.filler && <span className="rounded-full bg-muted px-2 py-0.5 text-xs">Filler</span>}
                {e.recap && <span className="rounded-full bg-muted px-2 py-0.5 text-xs">Recap</span>}
                {e.aired && <span className="text-xs text-muted-foreground hidden sm:inline">{new Date(e.aired).toLocaleDateString()}</span>}
                {e.score && <span className="text-xs text-amber-500">★ {e.score.toFixed(1)}</span>}
              </div>
            ))}
          </div>
          {eps.length > 24 && (
            <button onClick={() => setShowAllEps(!showAllEps)} className="mt-4 rounded-full border px-5 py-2 text-sm hover:bg-muted">
              {showAllEps ? 'Show fewer' : `Show all ${eps.length} episodes`}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
