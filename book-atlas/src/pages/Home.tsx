import { ArrowRight, BookMarked, Building2, Layers, Search, Sparkles, UserRound } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { featuredAuthors, featuredSeries, featuredSubjects, faqs } from '@/data/content'
import { searchBooks, slugify } from '@/lib/api'
import type { BookDoc } from '@/lib/types'
import LatestUpdates from '../components/LatestUpdates';

export default function Home() {
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    searchBooks('best books', 8)
      .then((data) => setBooks(data.docs.filter((book) => book.key)))
      .catch(() => setBooks([]))
      .finally(() => setLoading(false))
  }, [])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div>
      <LatestUpdates />
      <Seo title="BookAtlas | Book Discovery, Authors & Subjects" description="Explore books by author, subject, series, publisher, and edition. BookAtlas uses Open Library data to help readers discover their next book." canonical="/" structuredData={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'BookAtlas', url: 'https://bookatlas.example.com', potentialAction: { '@type': 'SearchAction', target: 'https://bookatlas.example.com/search?q={search_term_string}', 'query-input': 'required name=search_term_string' } }} />
      <section className="relative overflow-hidden border-b bg-[radial-gradient(circle_at_top_left,#fbbf24,transparent_35%),linear-gradient(135deg,#0f172a,#1e293b)] text-white">
        <div className="absolute right-8 top-8 hidden rotate-6 rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur lg:block"><BookMarked className="size-40 text-amber-300" /></div>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <Badge className="border-amber-300 bg-amber-400/10 text-amber-200 hover:bg-amber-400/10">Open Library powered • no API key required</Badge>
          <h1 className="mt-6 max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">Map the world of books, authors, subjects, and series.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">BookAtlas turns bibliographic data into a readable atlas. Start with a title, follow an author’s catalog, browse a subject, or compare publication details across editions and publishers.</p>
          <form onSubmit={submit} className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row" role="search">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-4 size-5 text-slate-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-14 rounded-2xl border-white/20 bg-white pl-12 text-base text-slate-950" placeholder="Try “Agatha Christie”, “fantasy”, or “Penguin”" />
            </div>
            <Button className="h-14 rounded-2xl bg-amber-400 px-7 text-base font-bold text-slate-950 hover:bg-amber-300">Search books</Button>
          </form>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-300">
            <span className="rounded-full border border-white/20 px-3 py-1">100M+ page expansion model</span>
            <span className="rounded-full border border-white/20 px-3 py-1">Schema.org Book markup</span>
            <span className="rounded-full border border-white/20 px-3 py-1">Dark and light modes</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: UserRound, title: 'Author pathways', text: 'Move from a book to its author and then through a broader bibliography, alternate names, and related reading.' },
            { icon: Layers, title: 'Subject discovery', text: 'Explore genre and topic shelves designed to expand into thousands of useful, crawlable collection pages.' },
            { icon: Building2, title: 'Publisher context', text: 'Understand edition and catalog patterns by following publisher links between related works.' },
          ].map((item) => <Card key={item.title} className="border-0 shadow-lg"><CardContent className="p-6"><item.icon className="size-9 text-amber-600" /><h2 className="mt-4 text-xl font-bold">{item.title}</h2><p className="mt-2 leading-7 text-slate-600 dark:text-slate-400">{item.text}</p></CardContent></Card>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Badge variant="secondary">Live data</Badge>
            <h2 className="mt-3 text-3xl font-black tracking-tight">Trending books from Open Library</h2>
            <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">These records are loaded from a real public API. Covers, ratings, authors, and publication years vary by available edition data.</p>
          </div>
          <Button asChild variant="outline" className="hidden sm:inline-flex"><Link to="/books">Browse more <ArrowRight /></Link></Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />) : books.map((book) => <BookCard key={book.key} book={book} />)}
        </div>
      </section>

      <section className="border-y bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex items-center gap-3"><Sparkles className="text-amber-600" /><h2 className="text-3xl font-black">Explore curated entry points</h2></div>
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div>
              <h3 className="mb-4 text-lg font-bold">Subjects</h3>
              <div className="flex flex-wrap gap-3">{featuredSubjects.slice(0, 8).map((subject) => <Link key={subject} className="rounded-full border px-4 py-2 text-sm font-medium hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950" to={`/subjects/${slugify(subject)}`}>{subject}</Link>)}</div>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-bold">Authors</h3>
              <div className="space-y-3">{featuredAuthors.map((author) => <Link key={author.key} className="block rounded-xl border p-4 hover:border-amber-500" to={`/authors/${slugify(author.name)}?key=${author.key}`}><span className="font-semibold">{author.name}</span><span className="mt-1 block text-sm text-slate-500">{author.note}</span></Link>)}</div>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-bold">Series</h3>
              <div className="space-y-3">{featuredSeries.map((series) => <Link key={series.name} className="block rounded-xl border p-4 hover:border-amber-500" to={`/series/${slugify(series.name)}`}><span className="font-semibold">{series.name}</span><span className="mt-1 block text-sm text-slate-500">{series.note}</span></Link>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <FAQ questions={faqs} />
      </section>
    </div>
  )
}
