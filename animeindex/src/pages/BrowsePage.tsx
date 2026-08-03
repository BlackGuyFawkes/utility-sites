import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import {
  topAnime, seasonalNow, topManga, topCharacters, searchAnime, searchManga, animeByGenre, GENRES,
  type Anime, type Manga, type Character,
} from '@/lib/api';
import { AnimeCard, MangaCard, CharacterCard, Grid, Pager, SkeletonGrid } from '@/components/Cards';

type Mode = 'top' | 'seasonal' | 'manga' | 'characters' | 'genre' | 'search-anime' | 'search-manga';

export default function BrowsePage({ mode }: { mode: Mode }) {
  const params = useParams();
  const genreId = params.id ? parseInt(params.id) : undefined;
  const term = decodeURIComponent(params.term ?? '');
  const [page, setPage] = useState(1);
  const [last, setLast] = useState(1);
  const [anime, setAnime] = useState<Anime[] | null>(null);
  const [manga, setManga] = useState<Manga[] | null>(null);
  const [chars, setChars] = useState<Character[] | null>(null);

  useEffect(() => { setPage(1); }, [mode, genreId, term]);

  useEffect(() => {
    setAnime(null); setManga(null); setChars(null);
    const setRes = (r: { pagination: { last_visible_page: number } }) => setLast(Math.min(r.pagination.last_visible_page, 25));
    if (mode === 'top') topAnime(page, 'bypopularity').then((r) => { setAnime(r.data); setRes(r); }).catch(() => setAnime([]));
    else if (mode === 'seasonal') seasonalNow(page).then((r) => { setAnime(r.data); setRes(r); }).catch(() => setAnime([]));
    else if (mode === 'manga') topManga(page).then((r) => { setManga(r.data); setRes(r); }).catch(() => setManga([]));
    else if (mode === 'characters') topCharacters(page).then((r) => { setChars(r.data); setRes(r); }).catch(() => setChars([]));
    else if (mode === 'genre' && genreId) animeByGenre(genreId, page).then((r) => { setAnime(r.data); setRes(r); }).catch(() => setAnime([]));
    else if (mode === 'search-anime') searchAnime(term, page).then((r) => { setAnime(r.data); setRes(r); }).catch(() => setAnime([]));
    else if (mode === 'search-manga') searchManga(term, page).then((r) => { setManga(r.data); setRes(r); }).catch(() => setManga([]));
  }, [mode, page, genreId, term]);

  const genreName = GENRES.find((g) => g.id === genreId)?.name;
  const title =
    mode === 'top' ? 'Most popular anime of all time'
    : mode === 'seasonal' ? 'Airing this season'
    : mode === 'manga' ? 'Top manga'
    : mode === 'characters' ? 'Most loved characters'
    : mode === 'genre' ? `Best ${genreName ?? ''} anime`
    : `Results for “${term}”`;

  const items = anime ?? manga ?? chars;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {items === null ? <SkeletonGrid /> : items.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">Nothing found.</p>
      ) : (
        <Grid>
          {anime?.map((a) => <AnimeCard key={a.mal_id} a={a} />)}
          {manga?.map((m) => <MangaCard key={m.mal_id} m={m} />)}
          {chars?.map((c) => <CharacterCard key={c.mal_id} c={c} />)}
        </Grid>
      )}
      <Pager page={page} last={last} onPage={setPage} />
    </div>
  );
}
