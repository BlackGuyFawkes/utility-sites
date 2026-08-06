import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { topAnime, seasonalNow, GENRES, type Anime } from '@/lib/api';
import { AnimeCard, Grid, SkeletonGrid } from '@/components/Cards';
import { Flame, Sparkles } from 'lucide-react';
import LatestUpdates from '../components/LatestUpdates';

export default function Home() {
  const [top, setTop] = useState<Anime[]>([]);
  const [season, setSeason] = useState<Anime[]>([]);

  useEffect(() => {
    topAnime(1, 'bypopularity').then((r) => setTop(r.data.slice(0, 12))).catch(() => {});
    seasonalNow().then((r) => setSeason(r.data.slice(0, 12))).catch(() => {});
  }, []);

  return (
    <div className="space-y-12">
      <LatestUpdates />
      <section className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold tracking-tight">Every anime, manga & character — <span className="text-rose-500">indexed</span></h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Browse hundreds of thousands of titles with scores, episodes, characters, and voice actors.
        </p>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2"><Sparkles className="h-5 w-5 text-rose-500" /> Airing this season</h2>
          <Link to="/seasonal" className="text-sm text-rose-500 hover:underline">View all →</Link>
        </div>
        {season.length === 0 ? <SkeletonGrid /> : <Grid>{season.map((a) => <AnimeCard key={a.mal_id} a={a} />)}</Grid>}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2"><Flame className="h-5 w-5 text-orange-500" /> Most popular of all time</h2>
          <Link to="/top" className="text-sm text-rose-500 hover:underline">View all →</Link>
        </div>
        {top.length === 0 ? <SkeletonGrid /> : <Grid>{top.map((a) => <AnimeCard key={a.mal_id} a={a} />)}</Grid>}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Browse by genre</h2>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((g) => (
            <Link key={g.id} to={`/genre/${g.id}/${g.name.toLowerCase().replace(/ /g, '-')}`} className="rounded-full border px-4 py-2 text-sm hover:bg-rose-500 hover:text-white hover:border-rose-500 transition">
              {g.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
