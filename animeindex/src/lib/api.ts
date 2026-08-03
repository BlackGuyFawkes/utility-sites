// Jikan (MyAnimeList) keyless API — ~3 req/sec, 60 req/min. Cached to be safe.
const J = 'https://api.jikan.moe/v4';

export interface Anime {
  mal_id: number;
  title: string;
  title_english?: string;
  title_japanese?: string;
  images: { jpg: { image_url: string; large_image_url: string } };
  type?: string;
  episodes?: number | null;
  status?: string;
  airing?: boolean;
  aired?: { from?: string; to?: string | null; string?: string };
  score?: number;
  scored_by?: number;
  rank?: number;
  popularity?: number;
  synopsis?: string;
  genres?: { mal_id: number; name: string }[];
  studios?: { mal_id: number; name: string }[];
  rating?: string;
  year?: number;
  season?: string;
}

export interface Manga {
  mal_id: number;
  title: string;
  images: { jpg: { image_url: string; large_image_url: string } };
  type?: string;
  chapters?: number | null;
  volumes?: number | null;
  status?: string;
  score?: number;
  synopsis?: string;
  genres?: { mal_id: number; name: string }[];
  published?: { string?: string };
}

export interface Character {
  mal_id: number;
  name: string;
  name_kanji?: string;
  images: { jpg: { image_url: string } };
  about?: string;
  favorites?: number;
  nicknames?: string[];
}

const cache = new Map<string, { t: number; data: unknown }>();
async function cachedGet<T>(path: string, ttlMs = 300_000): Promise<T> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.t < ttlMs) return hit.data as T;
  const res = await fetch(`${J}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  cache.set(path, { t: Date.now(), data });
  return data;
}

export async function topAnime(page = 1, filter?: string): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/top/anime?page=${page}&limit=24${filter ? `&filter=${filter}` : ''}`);
}

export async function seasonalNow(page = 1): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/seasons/now?page=${page}&limit=24&sfw=true`);
}

export async function getAnime(id: string): Promise<{ data: Anime }> {
  return cachedGet(`/anime/${id}/full`);
}

export async function getAnimeCharacters(id: string): Promise<{ data: { character: Character; role: string; voice_actors: { person: { mal_id: number; name: string }; language: string }[] }[] }> {
  return cachedGet(`/anime/${id}/characters`);
}

export async function getAnimeEpisodes(id: string, page = 1): Promise<{ data: { mal_id: number; title: string; aired?: string; score?: number; filler: boolean; recap: boolean }[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/anime/${id}/episodes?page=${page}`);
}

export async function searchAnime(q: string, page = 1): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/anime?q=${encodeURIComponent(q)}&page=${page}&limit=24&order_by=members&sort=desc&sfw=true`, 60_000);
}

export async function topManga(page = 1): Promise<{ data: Manga[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/top/manga?page=${page}&limit=24`);
}

export async function getManga(id: string): Promise<{ data: Manga }> {
  return cachedGet(`/manga/${id}/full`);
}

export async function searchManga(q: string, page = 1): Promise<{ data: Manga[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/manga?q=${encodeURIComponent(q)}&page=${page}&limit=24&order_by=members&sort=desc&sfw=true`, 60_000);
}

export async function topCharacters(page = 1): Promise<{ data: Character[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/top/characters?page=${page}&limit=24`);
}

export async function getCharacter(id: string): Promise<{ data: Character }> {
  return cachedGet(`/characters/${id}/full`);
}

export async function getCharacterAnime(id: string): Promise<{ data: { role: string; anime: { mal_id: number; title: string; images: { jpg: { image_url: string } } } }[] }> {
  return cachedGet(`/characters/${id}/anime`);
}

export async function searchCharacters(q: string): Promise<{ data: Character[] }> {
  return cachedGet(`/characters?q=${encodeURIComponent(q)}&limit=10&order_by=favorites&sort=desc`, 60_000);
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);
}

export const GENRES = [
  { id: 1, name: 'Action' }, { id: 2, name: 'Adventure' }, { id: 4, name: 'Comedy' },
  { id: 8, name: 'Drama' }, { id: 10, name: 'Fantasy' }, { id: 14, name: 'Horror' },
  { id: 7, name: 'Mystery' }, { id: 22, name: 'Romance' }, { id: 24, name: 'Sci-Fi' },
  { id: 36, name: 'Slice of Life' }, { id: 30, name: 'Sports' }, { id: 37, name: 'Supernatural' },
  { id: 41, name: 'Thriller' }, { id: 27, name: 'Shounen' }, { id: 42, name: 'Seinen' },
];

export async function animeByGenre(id: number, page = 1): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  return cachedGet(`/anime?genres=${id}&page=${page}&limit=24&order_by=score&sort=desc&sfw=true`);
}
