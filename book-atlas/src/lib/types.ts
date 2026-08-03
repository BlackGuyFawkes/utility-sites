export type BookDoc = {
  key: string
  title: string
  author_name?: string[]
  author_key?: string[]
  first_publish_year?: number
  publisher?: string[]
  subject?: string[]
  isbn?: string[]
  cover_i?: number
  cover_id?: number
  language?: string[]
  number_of_pages_median?: number
  ratings_average?: number
  ratings_count?: number
  first_sentence?: string[] | string
  series?: string[]
}

export type SearchResponse = {
  numFound: number
  docs: BookDoc[]
}

export type WorkDetail = {
  title?: string
  description?: string | { value: string }
  subjects?: string[]
  covers?: number[]
  authors?: { author?: { key?: string } }[]
  first_publish_date?: string
  subject_places?: string[]
  subject_times?: string[]
  links?: { title?: string; url?: string }[]
}

export type AuthorDetail = {
  name?: string
  birth_date?: string
  death_date?: string
  bio?: string | { value: string }
  alternate_names?: string[]
  photos?: number[]
  links?: { title?: string; url?: string }[]
  wikipedia?: string
}

export type PageMeta = {
  title: string
  description: string
  canonical: string
  ogType?: 'website' | 'article'
  structuredData?: Record<string, unknown>
}
