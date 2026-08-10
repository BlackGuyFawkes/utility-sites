// Kitsu public JSON:API adapter. The rest of the app keeps its existing data shape,
// so this file can switch providers without rewriting every page component.
const K = 'https://kitsu.io/api/edge';
const JSON_API_HEADERS = {
  Accept: 'application/vnd.api+json',
  'Content-Type': 'application/vnd.api+json',
};
const PLACEHOLDER_IMAGE = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22550%22%20height%3D%22780%22%20viewBox%3D%220%200%20550%20780%22%3E%3Crect%20width%3D%22550%22%20height%3D%22780%22%20fill%3D%22%2327272a%22%2F%3E%3Ctext%20x%3D%22275%22%20y%3D%22390%22%20fill%3D%22white%22%20font-size%3D%2232%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%3EAnimeIndex%3C%2Ftext%3E%3C%2Fsvg%3E';

type KitsuResource = {
  id: string;
  type: string;
  attributes?: Record<string, any>;
  relationships?: Record<string, { data?: any; links?: { related?: string } }>;
};
type KitsuDocument = {
  data: KitsuResource | KitsuResource[];
  included?: KitsuResource[];
  meta?: { count?: number };
  links?: { first?: string; prev?: string; next?: string; last?: string };
};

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
  const res = await fetch(`${K}${path}`, { headers: JSON_API_HEADERS });
  if (!res.ok) throw new Error(`Kitsu API error ${res.status}`);
  const data = await res.json() as T;
  cache.set(path, { t: Date.now(), data });
  return data;
}

function attrs(resource: KitsuResource) { return resource.attributes ?? {}; }
function seasonFromDate(date?: string) {
  if (!date) return undefined;
  const month = Number(date.slice(5, 7));
  if (month <= 3) return 'winter';
  if (month <= 6) return 'spring';
  if (month <= 9) return 'summer';
  return 'fall';
}
function statusLabel(status?: string) {
  if (!status) return undefined;
  return ({ current: 'Currently Airing', finished: 'Finished Airing', upcoming: 'Not yet aired', tba: 'To Be Announced', unreleased: 'Not yet aired' } as Record<string, string>)[status] ?? status;
}
function scoreFromRating(value?: string | number) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n / 10 : undefined;
}
function imageFrom(resource: KitsuResource) {
  const a = attrs(resource);
  const image = a.posterImage ?? a.image ?? a.coverImage ?? {};
  return image.original || image.large || image.medium || image.small || image.tiny || PLACEHOLDER_IMAGE;
}
function titleFrom(resource: KitsuResource) {
  const a = attrs(resource);
  return a.canonicalTitle || a.canonicalName || a.name || a.titles?.en || a.titles?.en_jp || `Record ${resource.id}`;
}

export const GENRES = [
  { id: 1, name: 'Action', slug: 'action' }, { id: 2, name: 'Adventure', slug: 'adventure' }, { id: 4, name: 'Comedy', slug: 'comedy' },
  { id: 8, name: 'Drama', slug: 'drama' }, { id: 10, name: 'Fantasy', slug: 'fantasy' }, { id: 14, name: 'Horror', slug: 'horror' },
  { id: 7, name: 'Mystery', slug: 'mystery' }, { id: 22, name: 'Romance', slug: 'romance' }, { id: 24, name: 'Sci-Fi', slug: 'science-fiction' },
  { id: 36, name: 'Slice of Life', slug: 'slice-of-life' }, { id: 30, name: 'Sports', slug: 'sports' }, { id: 37, name: 'Supernatural', slug: 'supernatural' },
  { id: 41, name: 'Thriller', slug: 'thriller' }, { id: 27, name: 'Shounen', slug: 'shounen' }, { id: 42, name: 'Seinen', slug: 'seinen' },
];

function normalizedGenre(name: string) { return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function legacyGenreId(name: string, fallback: string) {
  const slug = normalizedGenre(name);
  return GENRES.find((g) => g.slug === slug || normalizedGenre(g.name) === slug)?.id ?? (Number(fallback) || 9999);
}
function categoriesFor(resource: KitsuResource, included: KitsuResource[] = []) {
  const refs = resource.relationships?.categories?.data;
  if (!Array.isArray(refs)) return [];
  return refs.map((ref: { id: string; type: string }) => {
    const cat = included.find((item) => item.type === ref.type && item.id === ref.id);
    const a = cat ? attrs(cat) : {};
    const name = a.title || a.name || a.slug;
    return name ? { mal_id: legacyGenreId(name, ref.id), name } : null;
  }).filter(Boolean) as { mal_id: number; name: string }[];
}
function mapAnime(resource: KitsuResource, included: KitsuResource[] = []): Anime {
  const a = attrs(resource);
  const image = imageFrom(resource);
  const from = a.startDate || undefined;
  const to = a.endDate || undefined;
  const aired = [from, to].filter(Boolean).join(' to ');
  return {
    mal_id: Number(resource.id),
    title: titleFrom(resource),
    title_english: a.titles?.en || a.titles?.en_us || undefined,
    title_japanese: a.titles?.ja_jp || undefined,
    images: { jpg: { image_url: image, large_image_url: image } },
    type: a.subtype || a.showType || 'Anime',
    episodes: a.episodeCount ?? null,
    status: statusLabel(a.status),
    airing: a.status === 'current',
    aired: { from, to, string: aired || undefined },
    score: scoreFromRating(a.averageRating),
    scored_by: a.userCount ?? undefined,
    rank: a.ratingRank ?? undefined,
    popularity: a.popularityRank ?? undefined,
    synopsis: a.synopsis || a.description || undefined,
    genres: categoriesFor(resource, included),
    studios: [],
    rating: a.ageRatingGuide || a.ageRating || undefined,
    year: from ? Number(from.slice(0, 4)) : undefined,
    season: seasonFromDate(from),
  };
}
function mapManga(resource: KitsuResource, included: KitsuResource[] = []): Manga {
  const a = attrs(resource);
  const image = imageFrom(resource);
  const from = a.startDate || undefined;
  const to = a.endDate || undefined;
  return {
    mal_id: Number(resource.id),
    title: titleFrom(resource),
    images: { jpg: { image_url: image, large_image_url: image } },
    type: a.subtype || 'Manga',
    chapters: a.chapterCount ?? null,
    volumes: a.volumeCount ?? null,
    status: statusLabel(a.status),
    score: scoreFromRating(a.averageRating),
    synopsis: a.synopsis || a.description || undefined,
    genres: categoriesFor(resource, included),
    published: { string: [from, to].filter(Boolean).join(' to ') || undefined },
  };
}
function mapCharacter(resource: KitsuResource): Character {
  const a = attrs(resource);
  return {
    mal_id: Number(resource.id),
    name: titleFrom(resource),
    name_kanji: a.names?.ja_jp || a.names?.ja || undefined,
    images: { jpg: { image_url: imageFrom(resource) } },
    about: a.description || undefined,
    favorites: a.favoritesCount ?? undefined,
    nicknames: Array.isArray(a.otherNames) ? a.otherNames : [],
  };
}
function pagination(doc: KitsuDocument, page: number, perPage = 20) {
  const count = Number(doc.meta?.count ?? 0);
  const last = count > 0 ? Math.max(1, Math.ceil(count / perPage)) : (doc.links?.next ? page + 1 : page);
  return { last_visible_page: last };
}
function query(params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') q.set(key, String(value));
  return q.toString();
}
async function mediaCollection(kind: 'anime' | 'manga', params: Record<string, string | number | undefined>, page = 1, ttl = 300_000) {
  const perPage = 20;
  const path = `/${kind}?${query({ ...params, 'page[limit]': perPage, 'page[offset]': (page - 1) * perPage, include: 'categories' })}`;
  return cachedGet<KitsuDocument>(path, ttl);
}

export async function topAnime(page = 1, filter?: string): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  const sort = filter === 'bypopularity' ? '-userCount' : '-averageRating';
  const doc = await mediaCollection('anime', { sort }, page);
  return { data: (doc.data as KitsuResource[]).map((r) => mapAnime(r, doc.included)), pagination: pagination(doc, page) };
}
export async function seasonalNow(page = 1): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  const doc = await mediaCollection('anime', { 'filter[status]': 'current', sort: '-userCount' }, page);
  return { data: (doc.data as KitsuResource[]).map((r) => mapAnime(r, doc.included)), pagination: pagination(doc, page) };
}
export async function getAnime(id: string): Promise<{ data: Anime }> {
  const doc = await cachedGet<KitsuDocument>(`/anime/${encodeURIComponent(id)}?include=categories`);
  return { data: mapAnime(doc.data as KitsuResource, doc.included) };
}
export async function getAnimeCharacters(id: string): Promise<{ data: { character: Character; role: string; voice_actors: { person: { mal_id: number; name: string }; language: string }[] }[] }> {
  try {
    const doc = await cachedGet<KitsuDocument>(`/anime/${encodeURIComponent(id)}?include=characters.character`);
    const included = doc.included ?? [];
    const chars = included.filter((item) => item.type === 'characters');
    const mediaChars = included.filter((item) => item.type === 'mediaCharacters');
    const rows = chars.map((character) => {
      const join = mediaChars.find((m) => m.relationships?.character?.data?.id === character.id);
      return { character: mapCharacter(character), role: attrs(join ?? { id: '', type: '' }).role || 'Character', voice_actors: [] };
    });
    return { data: rows };
  } catch {
    return { data: [] };
  }
}
export async function getAnimeEpisodes(id: string, page = 1): Promise<{ data: { mal_id: number; title: string; aired?: string; score?: number; filler: boolean; recap: boolean }[]; pagination: { last_visible_page: number } }> {
  const perPage = 20;
  let doc: KitsuDocument;
  try {
    doc = await cachedGet<KitsuDocument>(`/episodes?${query({ 'filter[mediaId]': id, sort: 'number', 'page[limit]': perPage, 'page[offset]': (page - 1) * perPage })}`);
  } catch {
    doc = await cachedGet<KitsuDocument>(`/anime/${encodeURIComponent(id)}/episodes?${query({ sort: 'number', 'page[limit]': perPage, 'page[offset]': (page - 1) * perPage })}`);
  }
  return {
    data: (doc.data as KitsuResource[]).map((r) => {
      const a = attrs(r); const number = Number(a.number ?? a.relativeNumber ?? r.id);
      return { mal_id: number, title: a.canonicalTitle || a.titles?.en || a.titles?.en_jp || `Episode ${number}`, aired: a.airDate || undefined, filler: false, recap: false };
    }),
    pagination: pagination(doc, page, perPage),
  };
}
export async function searchAnime(q: string, page = 1): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  const doc = await mediaCollection('anime', { 'filter[text]': q, sort: '-userCount' }, page, 60_000);
  return { data: (doc.data as KitsuResource[]).map((r) => mapAnime(r, doc.included)), pagination: pagination(doc, page) };
}
export async function topManga(page = 1): Promise<{ data: Manga[]; pagination: { last_visible_page: number } }> {
  const doc = await mediaCollection('manga', { sort: '-userCount' }, page);
  return { data: (doc.data as KitsuResource[]).map((r) => mapManga(r, doc.included)), pagination: pagination(doc, page) };
}
export async function getManga(id: string): Promise<{ data: Manga }> {
  const doc = await cachedGet<KitsuDocument>(`/manga/${encodeURIComponent(id)}?include=categories`);
  return { data: mapManga(doc.data as KitsuResource, doc.included) };
}
export async function searchManga(q: string, page = 1): Promise<{ data: Manga[]; pagination: { last_visible_page: number } }> {
  const doc = await mediaCollection('manga', { 'filter[text]': q, sort: '-userCount' }, page, 60_000);
  return { data: (doc.data as KitsuResource[]).map((r) => mapManga(r, doc.included)), pagination: pagination(doc, page) };
}
export async function topCharacters(page = 1): Promise<{ data: Character[]; pagination: { last_visible_page: number } }> {
  const perPage = 20;
  let doc: KitsuDocument;
  try {
    doc = await cachedGet<KitsuDocument>(`/characters?${query({ sort: '-updatedAt', 'page[limit]': perPage, 'page[offset]': (page - 1) * perPage })}`);
  } catch {
    doc = await cachedGet<KitsuDocument>(`/characters?${query({ 'page[limit]': perPage, 'page[offset]': (page - 1) * perPage })}`);
  }
  return { data: (doc.data as KitsuResource[]).map(mapCharacter), pagination: pagination(doc, page, perPage) };
}
export async function getCharacter(id: string): Promise<{ data: Character }> {
  const doc = await cachedGet<KitsuDocument>(`/characters/${encodeURIComponent(id)}`);
  return { data: mapCharacter(doc.data as KitsuResource) };
}
export async function getCharacterAnime(id: string): Promise<{ data: { role: string; anime: { mal_id: number; title: string; images: { jpg: { image_url: string } } } }[] }> {
  try {
    const doc = await cachedGet<KitsuDocument>(`/media-characters?${query({ 'filter[characterId]': id, include: 'media', 'page[limit]': 20 })}`);
    const included = doc.included ?? [];
    const anime = included.filter((item) => item.type === 'anime');
    return { data: anime.map((item) => ({ role: 'Character', anime: { mal_id: Number(item.id), title: titleFrom(item), images: { jpg: { image_url: imageFrom(item) } } } })) };
  } catch {
    return { data: [] };
  }
}
export async function searchCharacters(q: string): Promise<{ data: Character[] }> {
  let doc: KitsuDocument;
  try {
    doc = await cachedGet<KitsuDocument>(`/characters?${query({ 'filter[name]': q, 'page[limit]': 10 })}`, 60_000);
  } catch {
    doc = await cachedGet<KitsuDocument>(`/characters?${query({ 'filter[text]': q, 'page[limit]': 10 })}`, 60_000);
  }
  return { data: (doc.data as KitsuResource[]).map(mapCharacter) };
}
export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);
}
export async function animeByGenre(id: number, page = 1): Promise<{ data: Anime[]; pagination: { last_visible_page: number } }> {
  const genre = GENRES.find((g) => g.id === id);
  if (!genre) return { data: [], pagination: { last_visible_page: 1 } };
  const doc = await mediaCollection('anime', { 'filter[categories]': genre.slug, sort: '-averageRating' }, page);
  return { data: (doc.data as KitsuResource[]).map((r) => mapAnime(r, doc.included)), pagination: pagination(doc, page) };
}
