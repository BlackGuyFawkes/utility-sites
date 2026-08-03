export type Meal = {
  idMeal: string
  strMeal: string
  strMealAlternate?: string
  strCategory?: string
  strArea?: string
  strInstructions?: string
  strMealThumb?: string
  strTags?: string
  strYoutube?: string
  strSource?: string
  [key: string]: string | undefined
}

export type Ingredient = {
  idIngredient: string
  strIngredient: string
  strDescription?: string
  strType?: string
}

export type MealsResponse = { meals: Meal[] | null }
export type IngredientsResponse = { meals: Ingredient[] | null }

export type PageMeta = {
  title: string
  description: string
  canonical: string
  ogType?: 'website' | 'article'
  structuredData?: Record<string, unknown>
}
