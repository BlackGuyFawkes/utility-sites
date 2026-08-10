import { ArrowRight, CalendarDays, Clapperboard, Search, Sparkles, Users } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimeCard } from '@/components/content/AnimeCard'
import { CharacterCard } from '@/components/content/CharacterCard'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { currentSeason, seasonalAnime, slugify, topAnime, topCharacters } from '@/lib/api'
import type { Anime, Character } from '@/lib/types'
import { faqs, genres } from '@/data/content'
import LatestUpdates from '../components/LatestUpdates';

export default function Home() {
  const [query, setQuery] = useState('')
  const [anime, setAnime] = useState<Anime[]>([])
  const [seasonal, setSeasonal] = useState<Anime[]>([])
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  useEffect(() => { Promise.all([topAnime(8), seasonalAnime(2026, currentSeason()), topCharacters(4)]).then(([top, season, chars]) => { setAnime(top.data); setSeasonal(season.data); setCharacters(chars.data) }).catch(() => {}).finally(() => setLoading(false)) }, [])
  function submit(event: FormEvent) { event.preventDefault(); if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`) }
  return <div><LatestUpdates />
    <Seo title="AnimeUniverse | Anime, Characters & Seasonal Charts" description="Explore anime series, characters, studios, voice actors, genres, and seasonal charts using live Kitsu API data on AnimeUniverse." canonical="/" structuredData={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'AnimeUniverse', url: 'https://animeuniverse.example.com', potentialAction: { '@type': 'SearchAction', target: 'https://animeuniverse.example.com/search?q={search_term_string}', 'query-input': 'required name=search_term_string' } }} />
    <section className="relative overflow-hidden border-b bg-[radial-gradient(circle_at_20%_20%,#d946ef,transparent_32%),radial-gradient(circle_at_80%_10%,#06b6d4,transparent_28%),#09090b] text-white"><div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28"><Badge className="border-fuchsia-300 bg-fuchsia-400/10 text-fuchsia-200 hover:bg-fuchsia-400/10">Live Kitsu API data • no key required</Badge><h1 className="mt-6 max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">Explore every corner of the anime universe.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">Follow anime to characters, characters to voice actors, studios to portfolios, and seasons to new releases — all organized for discovery and SEO-ready scale.</p><form onSubmit={submit} className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-4 top-4 size-5 text-zinc-400" /><Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-14 rounded-2xl bg-white pl-12 text-zinc-950" placeholder="Try “Frieren”, “One Piece”, or “Studio Ghibli”" /></div><Button className="h-14 rounded-2xl bg-fuchsia-500 px-7 font-bold hover:bg-fuchsia-400">Search</Button></form><div className="mt-8 flex flex-wrap gap-3 text-sm text-zinc-300"><span className="rounded-full border border-white/20 px-3 py-1">100M+ page expansion model</span><span className="rounded-full border border-white/20 px-3 py-1">Schema.org TVSeries</span><span className="rounded-full border border-white/20 px-3 py-1">Seasonal charts</span></div></div></section>
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="grid gap-6 md:grid-cols-3">{[[Clapperboard, 'Series intelligence', 'Scores, episodes, airing status, genres, studios, and synopsis context.'], [Users, 'Character pathways', 'Move from characters to appearances and voice actors.'], [CalendarDays, 'Seasonal discovery', 'Track current releases and compare upcoming seasonal charts.']].map(([Icon, title, text]) => <Card key={String(title)} className="border-0 shadow-lg"><CardContent className="p-6"><Icon className="size-9 text-fuchsia-500" /><h2 className="mt-4 text-xl font-black">{String(title)}</h2><p className="mt-2 leading-7 text-zinc-600 dark:text-zinc-400">{String(text)}</p></CardContent></Card>)}</div></section>
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><div className="flex items-end justify-between gap-4"><div><Badge variant="secondary">Top anime</Badge><h2 className="mt-3 text-3xl font-black">Highest-rated series and films</h2><p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">Scores and rankings come from the live Kitsu catalog and can change over time.</p></div><Button asChild variant="outline" className="hidden sm:inline-flex"><Link to="/anime">View all <ArrowRight /></Link></Button></div><div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{loading ? Array.from({length:8}).map((_,i)=><div key={i} className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />) : anime.map((item)=><AnimeCard key={item.mal_id} anime={item} />)}</div></section>
    <section className="border-y bg-white dark:bg-zinc-900"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="flex items-center gap-3"><Sparkles className="text-fuchsia-500" /><h2 className="text-3xl font-black">Genre pathways</h2></div><div className="mt-6 flex flex-wrap gap-3">{genres.map((genre)=><Link key={genre} className="rounded-full border px-4 py-2 text-sm font-semibold hover:border-fuchsia-500 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950" to={`/genres/${slugify(genre)}`}>{genre}</Link>)}</div><div className="mt-12 grid gap-8 lg:grid-cols-2"><div><h3 className="text-2xl font-black">This season</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">{seasonal.slice(0,4).map((item)=><Link key={item.mal_id} to={`/anime/${item.mal_id}`} className="rounded-2xl border p-4 hover:border-fuchsia-500"><span className="font-bold">{item.title}</span><span className="mt-1 block text-sm text-zinc-500">{item.type} • {item.episodes || '?'} episodes</span></Link>)}</div></div><div><h3 className="text-2xl font-black">Beloved characters</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">{characters.map((item)=><CharacterCard key={item.mal_id} character={item} />)}</div></div></div></div></section>
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6"><FAQ questions={faqs} /></section>
  </div>
}
