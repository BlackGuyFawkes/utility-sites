import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { searchBooks } from '@/lib/api'
import type { BookDoc } from '@/lib/types'

export default function PublisherPage() {
  const { slug = 'penguin-books' } = useParams()
  const name = slug.split('-').map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ')
  const [books, setBooks] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    searchBooks(`publisher:${name}`, 12)
      .then((data) => setBooks(data.docs))
      .catch(() => setBooks([]))
      .finally(() => setLoading(false))
  }, [name])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title={`${name} | Publisher Catalog`} description={`Explore books published by ${name}. Browse publication years, subjects, authors, and catalog patterns on BookAtlas.`} canonical={`/publishers/${slug}`} structuredData={{ '@context': 'https://schema.org', '@type': 'Organization', name }} />
      <Breadcrumbs items={[{ label: 'Publishers' }, { label: name }]} />
      <h1 className="text-5xl font-black tracking-tight">{name}</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">This publisher page gathers Open Library records where {name} appears in publication metadata. Use it to compare catalogs, discover recurring subjects, and identify editions associated with the imprint. Publisher names can vary across historical records and corporate imprints.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />) : books.map((book) => <BookCard key={book.key} book={book} />)}
      </div>
      <FAQ questions={[{ question: 'Does this page list every title from the publisher?', answer: 'No. It shows matching Open Library records available to this MVP. Complete publisher catalogs may require additional rights and data sources.' }, { question: 'Why do imprint names differ?', answer: 'Publishers often use multiple imprints, regional entities, and historical names. Catalog records may preserve the imprint printed in a specific edition.' }, { question: 'Can publishers request corrections?', answer: 'Yes. Contact BookAtlas with official catalog links and the affected records so our team can review explanatory content and metadata handling.' }]} />
    </div>
  )
}
