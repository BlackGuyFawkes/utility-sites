import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AnimeCard } from '@/components/content/AnimeCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { topAnime } from '@/lib/api'
import type { Anime } from '@/lib/types'

export default function AnimeBrowse() {
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<Anime[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  useEffect(() => { topAnime(24).then((res)=>setItems(res.data)).catch(()=>setItems([])).finally(()=>setLoading(false)) }, [])
  function submit(event: FormEvent){ event.preventDefault(); if(query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`) }
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><Seo title="Top Anime | AnimeUniverse" description="Browse top-rated anime series and films from Jikan. Compare scores, episodes, genres, studios, airing status, and seasonal releases." canonical="/anime" structuredData={{'@context':'https://schema.org','@type':'CollectionPage',name:'Top anime'}} /><Breadcrumbs items={[{label:'Anime'}]} /><h1 className="text-5xl font-black tracking-tight">Top anime</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">Browse the highest-rated anime records in the Jikan index. Open any title to see its synopsis, characters, studios, genres, airing details, and related discovery paths.</p><form onSubmit={submit} className="mt-8 flex max-w-2xl gap-3"><Input value={query} onChange={(e)=>setQuery(e.target.value)} className="h-12" placeholder="Search anime…" /><Button className="h-12">Search</Button></form><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{loading ? Array.from({length:12}).map((_,i)=><div key={i} className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />) : items.map((item)=><AnimeCard key={item.mal_id} anime={item} />)}</div></div>
}
