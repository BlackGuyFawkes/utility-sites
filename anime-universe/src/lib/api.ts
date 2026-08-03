import type { Anime, ApiItem, ApiList, Character, Person, Producer } from '@/lib/types'

const API = 'https://api.jikan.moe/v4'

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`)
  if (response.status === 429) throw new Error('Jikan API rate limit reached. Please wait a moment and try again.')
  if (!response.ok) throw new Error('Anime data is temporarily unavailable.')
  return response.json()
}

export function topAnime(limit = 12) {
  return request<ApiList<Anime>>(`/top/anime?limit=${limit}`)
}
export function searchAnime(query: string, limit = 24) {
  return request<ApiList<Anime>>(`/anime?q=${encodeURIComponent(query)}&limit=${limit}&order_by=members&sort=desc`)
}
export function seasonalAnime(year = new Date().getFullYear(), season = currentSeason()) {
  return request<ApiList<Anime>>(`/seasons/${year}/${season}?limit=12`)
}
export function animeDetail(id: string | number) {
  return request<ApiItem<Anime>>(`/anime/${id}/full`)
}
export function topCharacters(limit = 12) {
  return request<ApiList<Character>>(`/top/characters?limit=${limit}`)
}
export function characterDetail(id: string | number) {
  return request<ApiItem<Character>>(`/characters/${id}/full`)
}
export function personDetail(id: string | number) {
  return request<ApiItem<Person>>(`/people/${id}/full`)
}
export function producerDetail(id: string | number) {
  return request<ApiItem<Producer>>(`/producers/${id}/full`)
}
export function producerAnime(id: string | number) {
  return request<ApiList<Anime>>(`/anime?producers=${id}&limit=12&order_by=members&sort=desc`)
}
export function animeCharacters(id: string | number) {
  return request<ApiList<{ character: Character; role: string; voice_actors?: { language: string; person: Person }[] }>>(`/anime/${id}/characters`)
}
export function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
export function currentSeason() {
  const month = new Date().getMonth() + 1
  if (month <= 3) return 'winter'
  if (month <= 6) return 'spring'
  if (month <= 9) return 'summer'
  return 'fall'
}
export function truncate(text = '', length = 160) {
  return text.length > length ? `${text.slice(0, length - 1).trim()}…` : text
}
