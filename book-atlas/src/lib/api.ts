import type { AuthorDetail, BookDoc, SearchResponse, WorkDetail } from '@/lib/types'

const API = 'https://openlibrary.org'

export async function searchBooks(query = 'classic literature', limit = 12): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query, limit: String(limit) })
  const response = await fetch(`${API}/search.json?${params}`)
  if (!response.ok) throw new Error('Unable to load books right now.')
  return response.json()
}

export async function subjectBooks(subject: string, limit = 12): Promise<BookDoc[]> {
  const response = await fetch(`${API}/subjects/${encodeURIComponent(subject)}.json?limit=${limit}`)
  if (!response.ok) throw new Error('Unable to load this subject right now.')
  const json = await response.json()
  return json.works || []
}

export async function workDetail(workKey: string): Promise<WorkDetail> {
  const id = workKey.startsWith('/works/') ? workKey : `/works/${workKey}`
  const response = await fetch(`${API}${id}.json`)
  if (!response.ok) throw new Error('Book details are temporarily unavailable.')
  return response.json()
}

export async function authorDetail(authorKey: string): Promise<AuthorDetail> {
  const clean = authorKey.replace('/authors/', '')
  const response = await fetch(`${API}/authors/${clean}.json`)
  if (!response.ok) throw new Error('Author details are temporarily unavailable.')
  return response.json()
}

export async function authorWorks(authorKey: string, limit = 12): Promise<BookDoc[]> {
  const clean = authorKey.replace('/authors/', '')
  const response = await fetch(`${API}/authors/${clean}/works.json?limit=${limit}`)
  if (!response.ok) throw new Error('Author books are temporarily unavailable.')
  const json = await response.json()
  return json.entries || []
}

export function workId(key = '') {
  return key.replace('/works/', '')
}

export function coverUrl(coverId?: number, size: 'S' | 'M' | 'L' = 'M') {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : undefined
}

export function textValue(value?: string | { value: string }, fallback = '') {
  if (!value) return fallback
  return typeof value === 'string' ? value : value.value || fallback
}

export function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
