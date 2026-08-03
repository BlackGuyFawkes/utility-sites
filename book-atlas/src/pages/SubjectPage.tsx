import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { subjectBooks } from '@/lib/api'
import { featuredSubjects } from '@/data/content'
import type { BookDoc } from '@/lib/types'

export default function SubjectPage() {
  const { subject = 'fantasy' } = useParams()
  const label = subject.split('-').map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ')
  const [books, setBooks] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    subjectBooks(subject.replace(/-/g, ' '), 20)
      .then(setBooks)
      .catch(() => setBooks([]))
      .finally(() => setLoading(false))
  }, [subject])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title={`${label} Books | Subject Collection`} description={`Browse ${label} books on BookAtlas. Discover notable titles, authors, publishers, and related subject pathways using live Open Library data.`} canonical={`/subjects/${subject}`} structuredData={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${label} books` }} />
      <Breadcrumbs items={[{ label: 'Subjects' }, { label }]} />
      <h1 className="text-5xl font-black tracking-tight">{label} books</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">This collection gathers Open Library works associated with {label}. Use it as a starting shelf, then follow authors, publication details, and related subjects to expand your reading path. Subject labels can be broad, so individual records may reflect different editions or cataloging traditions.</p>
      <div className="mt-8 flex flex-wrap gap-3">{featuredSubjects.map((item) => <Link key={item} to={`/subjects/${item.toLowerCase().replace(/\s+/g, '-')}`} className={`rounded-full border px-4 py-2 text-sm font-medium ${item.toLowerCase() === label.toLowerCase() ? 'bg-amber-400 text-slate-950' : 'hover:border-amber-500'}`}>{item}</Link>)}</div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />) : books.map((book) => <BookCard key={book.key} book={{ ...book, cover_i: book.cover_id }} />)}
      </div>
      <FAQ questions={[{ question: `How are ${label} books selected?`, answer: `They are selected from Open Library records assigned to the ${label} subject. The result reflects the API’s available catalog rather than a complete universal list.` }, { question: 'Why does a book appear in multiple subjects?', answer: 'Books commonly span genres and topics. Subject links are intentionally overlapping to help readers discover adjacent categories.' }, { question: 'Can I browse more than the first page?', answer: 'This MVP loads a curated first shelf. Future iterations will add pagination, sorting, filters, and expanded subject collections.' }]} />
    </div>
  )
}
