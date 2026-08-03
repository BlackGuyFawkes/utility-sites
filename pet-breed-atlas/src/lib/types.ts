export type Breed = {
  id: number | string
  name: string
  species: 'dog' | 'cat'
  temperament?: string
  life_span?: string
  origin?: string
  bred_for?: string
  breed_group?: string
  weight?: { metric?: string; imperial?: string }
  height?: { metric?: string; imperial?: string }
  image?: { url?: string }
  reference_image_id?: string
  description?: string
  adaptability?: number
  affection_level?: number
  child_friendly?: number
  dog_friendly?: number
  energy_level?: number
  grooming?: number
  health_issues?: number
  intelligence?: number
  shedding_level?: number
  social_needs?: number
  stranger_friendly?: number
  vocalisation?: number
  hypoallergenic?: number
}

export type PageMeta = { title:string; description:string; canonical:string; ogType?:'website'|'article'; structuredData?:Record<string,unknown> }
export type CareGuide = { title:string; slug:string; category:string; summary:string; sections:{heading:string;body:string}[] }
export type HealthTopic = { title:string; slug:string; species:string; summary:string; signs:string[]; care:string[] }
