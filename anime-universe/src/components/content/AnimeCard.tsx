import { Star, Tv } from 'lucide-react'
import { Link } from 'react-router'
import type { Anime } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function AnimeCard({ anime }: { anime: Anime }) {
  const image = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url
  return <Card className="group h-full overflow-hidden transition hover:-translate-y-1 hover:shadow-2xl"><CardContent className="p-3"><Link to={`/anime/${anime.mal_id}`}><div className="grid h-72 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-fuchsia-100 to-cyan-100 dark:from-zinc-800 dark:to-zinc-900">{image ? <img src={image} alt={`${anime.title} poster`} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" /> : <Tv className="size-14 text-zinc-400" />}</div><h2 className="mt-4 line-clamp-2 text-lg font-black leading-snug">{anime.title}</h2></Link><div className="mt-2 flex flex-wrap gap-2 text-xs"><Badge variant="secondary">{anime.type || 'Anime'}</Badge>{anime.year && <Badge variant="outline">{anime.year}</Badge>}{anime.score && <Badge variant="outline"><Star className="mr-1 size-3 fill-amber-400 text-amber-400" />{anime.score.toFixed(2)}</Badge>}</div></CardContent></Card>
}
