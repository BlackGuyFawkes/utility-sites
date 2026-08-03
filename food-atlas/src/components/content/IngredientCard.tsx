import { Apple, Carrot } from 'lucide-react'
import { Link } from 'react-router'
import type { Ingredient } from '@/lib/types'
import { slugify, truncate } from '@/lib/api'
import { Card,CardContent } from '@/components/ui/card'
export function IngredientCard({ingredient}:{ingredient:Ingredient}){return <Card className="h-full transition hover:-translate-y-1 hover:shadow-xl"><CardContent className="p-5"><Link to={`/ingredients/${slugify(ingredient.strIngredient)}`}><div className="grid size-16 place-items-center rounded-2xl bg-lime-100 text-lime-700 dark:bg-lime-950 dark:text-lime-300">{ingredient.strType?.toLowerCase().includes('fruit')?<Apple/>:<Carrot/>}</div><h2 className="mt-4 text-lg font-black">{ingredient.strIngredient}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-600 dark:text-stone-400">{truncate(ingredient.strDescription||`Explore recipes using ${ingredient.strIngredient}.`,120)}</p></Link></CardContent></Card>}
