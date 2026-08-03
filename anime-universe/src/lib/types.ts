export type Anime = {
  mal_id: number
  title: string
  title_english?: string
  title_japanese?: string
  images?: { jpg?: { image_url?: string; large_image_url?: string } }
  synopsis?: string
  type?: string
  episodes?: number
  status?: string
  score?: number
  scored_by?: number
  rank?: number
  popularity?: number
  year?: number
  season?: string
  rating?: string
  duration?: string
  genres?: { mal_id: number; name: string }[]
  studios?: { mal_id: number; name: string }[]
}

export type Character = {
  mal_id: number
  name: string
  name_kanji?: string
  nicknames?: string[]
  about?: string
  favorites?: number
  images?: { jpg?: { image_url?: string } }
  anime?: { role?: string; anime?: { mal_id: number; title: string; images?: { jpg?: { image_url?: string } } } }[]
  voices?: { language?: string; person?: { mal_id: number; name: string } }[]
}

export type Person = {
  mal_id: number
  name: string
  given_name?: string
  family_name?: string
  about?: string
  birthday?: string
  favorites?: number
  images?: { jpg?: { image_url?: string } }
  voices?: { anime?: { mal_id: number; title: string }; character?: { mal_id: number; name: string } }[]
}

export type ApiList<T> = { data: T[]; pagination?: { has_next_page?: boolean; last_visible_page?: number } }
export type ApiItem<T> = { data: T }

export type Producer = {
  mal_id: number
  titles?: { title: string }[]
  images?: { jpg?: { image_url?: string } }
  established?: string
  about?: string
  count?: number
  favorites?: number
}

export type PageMeta = {
  title: string
  description: string
  canonical: string
  ogType?: 'website' | 'article'
  structuredData?: Record<string, unknown>
}
