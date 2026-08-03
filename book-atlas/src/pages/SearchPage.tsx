import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { searchBooks } from '@/lib/api'
import type { BookDoc } from '@/lib/types'

export default function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [query, setQuery] = useState(q)
  const [books, setBooks] = useState<BookDoc[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!q) return
    setQuery(q)
    setLoading(true)
    searchBooks(q, 24)
      .then((data) => { setBooks(data.docs); setTotal(data.numFound); setError('') })
      .catch((error) => setError(error.message))
      .finally(() => setLoading(false))
  }, [q])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title={`Search results for ${q || 'books'}`} description={`Search BookAtlas for ${q || 'books, authors, publishers, and subjects'}. Browse live Open Library records and follow related reading paths.`} canonical={`/search?q=${encodeURIComponent(q)}`} />
      <Breadcrumbs items={[{ label: 'Search' }]} />
      <h1 className="text-4xl font-black tracking-tight">Search BookAtlas</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">Search by title, author, publisher, ISBN, or topic. Results come live from Open Library and may include multiple editions of the same underlying work.</p>
      <form onSubmit={submit} className="mt-8 flex max-w-2xl gap-3">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-12" placeholder="Search by title, author, ISBN, publisher…" />
        <Button className="h-12">Search</Button>
      </form>
      <p className="mt-6 text-sm text-slate-500">{loading ? `Searching for “${q}”…` : error ? error : `${total.toLocaleString()} results for “${q}”`}</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />) : books.map((book) => <BookCard key={book.key} book={book} />)}
      </div>
      {!loading && !error && books.length === 0 && <div className="mt-10 rounded-2xl border p-8"><h2 className="text-xl font-bold">No matching records</h2><p className="mt-2 text-slate-600 dark:text-slate-400">Try a shorter title, an author’s last name, or a broader subject. Historical records often use alternate spellings.</p></div>}
      <FAQ questions={[{ question: 'Why do duplicate books appear?', answer: 'Open Library can list separate editions, translations, reprints, and work-level records. Open a result to compare available publication details.' }, { question: 'Can I search by ISBN?', answer: 'Yes. Enter a 10-digit or 13-digit ISBN without punctuation for the best chance of matching an edition record.' }, { question: 'Are search results ranked by quality?', answer: 'No. Ranking is determined by the API and search relevance, not by editorial quality or commercial promotion.' }]} />
    </div>
  )
}
