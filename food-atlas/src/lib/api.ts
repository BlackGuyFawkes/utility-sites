import type { IngredientsResponse, Meal, MealsResponse } from '@/lib/types'

const API = 'https://www.themealdb.com/api/json/v1/1'

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`)
  if (!response.ok) throw new Error('Recipe data is temporarily unavailable.')
  return response.json()
}

export function searchMeals(query: string) { return request<MealsResponse>(`/search.php?s=${encodeURIComponent(query)}`) }
export function mealById(id: string) { return request<MealsResponse>(`/lookup.php?i=${encodeURIComponent(id)}`) }
export function filterByArea(area: string) { return request<MealsResponse>(`/filter.php?a=${encodeURIComponent(area)}`) }
export function filterByCategory(category: string) { return request<MealsResponse>(`/filter.php?c=${encodeURIComponent(category)}`) }
export function filterByIngredient(ingredient: string) { return request<MealsResponse>(`/filter.php?i=${encodeURIComponent(ingredient)}`) }
export function randomMeals(count = 8) { return Promise.all(Array.from({ length: count }, () => request<MealsResponse>('/random.php'))) }
export function allIngredients() { return request<IngredientsResponse>('/list.php?i=list') }
export function allCategories() { return request<MealsResponse>('/list.php?c=list') }
export function allAreas() { return request<MealsResponse>('/list.php?a=list') }

export function ingredientsFor(meal: Meal) {
  return Array.from({ length: 20 }, (_, index) => {
    const i = index + 1
    const ingredient = meal[`strIngredient${i}`]?.trim()
    const measure = meal[`strMeasure${i}`]?.trim()
    return ingredient ? { ingredient, measure: measure || 'To taste' } : null
  }).filter(Boolean) as { ingredient: string; measure: string }[]
}

export function slugify(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }
export function truncate(text = '', length = 160) { return text.length > length ? `${text.slice(0, length - 1).trim()}…` : text }
export function instructionSteps(text = '') { return text.split(/\r?\n|\.\s+/).map((step) => step.trim()).filter(Boolean).slice(0, 10) }
export function mealSummary(meal: Meal) { return `${meal.strArea || 'International'} ${meal.strCategory || 'recipe'} with ${ingredientsFor(meal).length} listed ingredients.` }
