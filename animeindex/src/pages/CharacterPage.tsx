import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getCharacter, getCharacterAnime, slugify, type Character } from '@/lib/api';

interface Appearance { role: string; anime: { mal_id: number; title: string; images: { jpg: { image_url: string } } } }

export default function CharacterPage() {
  const { id } = useParams();
  const [char, setChar] = useState<Character | null>(null);
  const [appears, setAppears] = useState<Appearance[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setChar(null); setAppears([]);
    getCharacter(id).then((r) => setChar(r.data)).catch(() => setError(true));
    getCharacterAnime(id).then((r) => setAppears(r.data)).catch(() => {});
  }, [id]);

  if (error) return <div className="text-center py-16"><h1 className="text-2xl font-bold">Character not found</h1><Link to="/" className="text-rose-500 underline">Back home</Link></div>;
  if (!char) return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6">
        <img src={char.images.jpg.image_url} alt={char.name} className="w-56 rounded-2xl border shadow-lg mx-auto md:mx-0 object-cover" />
        <div className="space-y-3 flex-1">
          <h1 className="text-3xl font-bold">{char.name}</h1>
          {char.name_kanji && <p className="text-muted-foreground">{char.name_kanji}</p>}
          <div className="flex flex-wrap gap-2 text-sm">
            {char.favorites !== undefined && <span className="rounded-full bg-rose-500/10 text-rose-500 px-3 py-1 font-medium">♥ {char.favorites.toLocaleString()} favorites</span>}
            {char.nicknames?.slice(0, 4).map((n) => <span key={n} className="rounded-full border px-3 py-1">“{n}”</span>)}
          </div>
        </div>
      </div>
      {char.about && (
        <section>
          <h2 className="text-xl font-semibold mb-2">About</h2>
          <p className="text-sm leading-relaxed text-muted-foreground max-w-4xl whitespace-pre-line">{char.about}</p>
        </section>
      )}
      {appears.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Appears in</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {appears.slice(0, 18).map((a) => (
              <Link key={a.anime.mal_id} to={`/anime/${a.anime.mal_id}/${slugify(a.anime.title)}`} className="group">
                <img src={a.anime.images.jpg.image_url} alt={a.anime.title} className="aspect-[2/3] w-full rounded-xl border object-cover group-hover:shadow-lg transition" loading="lazy" />
                <p className="text-xs font-medium mt-1.5 truncate">{a.anime.title}</p>
                <p className="text-xs text-muted-foreground">{a.role}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
