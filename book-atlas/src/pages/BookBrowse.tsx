import { Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { searchBooks } from '@/lib/api'
import type { BookDoc } from '@/lib/types'

export default function BookBrowse() {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || 'classic literature')
  const [books, setBooks] = useState<BookDoc[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    searchBooks(query || 'classic literature', 24)
      .then((data) => { setBooks(data.docs); setTotal(data.numFound); setError('') })
      .catch((error) => setError(error.message))
      .finally(() => setLoading(false))
  }, [])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title="Browse Books | BookAtlas" description="Browse live book records from Open Library by title, author, subject, publisher, and edition details. Find your next read on BookAtlas." canonical="/books" structuredData={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Book browse' }} />
      <Breadcrumbs items={[{ label: 'Books' }]} />
      <h1 className="text-4xl font-black tracking-tight">Browse books</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">Start with a broad shelf of classic and popular books, then open a record to see author links, publishers, subjects, and related reading paths. BookAtlas explains what each record contains so incomplete historical metadata is easier to understand.</p>
      <form onSubmit={submit} className="mt-8 flex max-w-2xl gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-3 size-5 text-slate-400" /><Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-12 pl-10" /></div>
        <Button className="h-12">Search</Button>
      </form>
      <p className="mt-6 text-sm text-slate-500">{loading ? 'Loading live book records…' : error ? error : `${total.toLocaleString()} matching Open Library records`}</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />) : books.map((book) => <BookCard key={book.key} book={book} />)}
      </div>
    </div>
  )
}
