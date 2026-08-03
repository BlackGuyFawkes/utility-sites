import { Heart } from 'lucide-react'
import { Link } from 'react-router'
import type { Character } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function CharacterCard({ character }: { character: Character }) {
  const image = character.images?.jpg?.image_url
  return <Card className="h-full overflow-hidden transition hover:-translate-y-1 hover:shadow-xl"><CardContent className="p-4"><Link to={`/characters/${character.mal_id}`}><div className="grid h-64 place-items-center overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800">{image ? <img src={image} alt={`${character.name} portrait`} className="h-full w-full object-cover" loading="lazy" /> : <Heart className="size-12 text-zinc-400" />}</div><h2 className="mt-4 text-lg font-black">{character.name}</h2></Link>{character.name_kanji && <p className="text-sm text-zinc-500">{character.name_kanji}</p>}<Badge className="mt-3" variant="secondary"><Heart className="mr-1 size-3" />{character.favorites?.toLocaleString() || 0} favorites</Badge></CardContent></Card>
}
