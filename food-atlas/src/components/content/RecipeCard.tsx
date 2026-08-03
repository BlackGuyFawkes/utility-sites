import { MapPin, Utensils } from 'lucide-react'
import { Link } from 'react-router'
import type { Meal } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Card,CardContent } from '@/components/ui/card'
export function RecipeCard({meal}:{meal:Meal}){return <Card className="group h-full overflow-hidden transition hover:-translate-y-1 hover:shadow-2xl"><CardContent className="p-3"><Link to={`/recipes/${meal.idMeal}`}><div className="grid h-64 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-orange-100 to-lime-100 dark:from-stone-800 dark:to-stone-900">{meal.strMealThumb?<img src={meal.strMealThumb} alt={`${meal.strMeal} dish`} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy"/>:<Utensils className="size-14 text-stone-400"/>}</div><h2 className="mt-4 line-clamp-2 text-lg font-black leading-snug">{meal.strMeal}</h2></Link><div className="mt-3 flex flex-wrap gap-2 text-xs">{meal.strCategory&&<Badge variant="secondary">{meal.strCategory}</Badge>}{meal.strArea&&<Badge variant="outline"><MapPin className="mr-1 size-3"/>{meal.strArea}</Badge>}</div></CardContent></Card>}
