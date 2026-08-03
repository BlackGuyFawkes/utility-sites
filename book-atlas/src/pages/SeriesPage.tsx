import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { searchBooks } from '@/lib/api'
import type { BookDoc } from '@/lib/types'

export default function SeriesPage() {
  const { slug = 'harry-potter' } = useParams()
  const name = slug.split('-').map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ')
  const [books, setBooks] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    searchBooks(`${name} series`, 12)
      .then((data) => setBooks(data.docs))
      .catch(() => setBooks([]))
      .finally(() => setLoading(false))
  }, [name])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title={`${name} Series | Reading Order & Books`} description={`Explore the ${name} series on BookAtlas. Find books, author information, publication years, publishers, and related series reading paths.`} canonical={`/series/${slug}`} structuredData={{ '@context': 'https://schema.org', '@type': 'CreativeWorkSeries', name }} />
      <Breadcrumbs items={[{ label: 'Series' }, { label: name }]} />
      <h1 className="text-5xl font-black tracking-tight">{name} series</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">Use this series page to survey books associated with {name}. Because public catalog records may separate editions and work-level entries, verify a formal reading order when chronology matters. BookAtlas will expand this page type with ordered volumes and edition comparisons.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />) : books.map((book) => <BookCard key={book.key} book={book} />)}
      </div>
      <FAQ questions={[{ question: 'Is this a verified reading order?', answer: 'No. This MVP searches Open Library for series-associated books and displays publication context. A curated order will be added in a later release.' }, { question: 'Why do editions repeat?', answer: 'Publishers release multiple printings, translations, and special editions. API search can return separate records for those variants.' }, { question: 'How can I continue exploring?', answer: 'Open a book and follow author, subject, publisher, and related-book links to understand the series’ broader catalog context.' }]} />
    </div>
  )
}
