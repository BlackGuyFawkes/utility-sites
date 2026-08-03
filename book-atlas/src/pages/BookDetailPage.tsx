import { BookOpen, Building2, Calendar, Languages, Link2, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { coverUrl, searchBooks, slugify, textValue, workDetail } from '@/lib/api'
import type { BookDoc, WorkDetail } from '@/lib/types'

export default function BookDetailPage() {
  const { workKey = '' } = useParams()
  const [work, setWork] = useState<WorkDetail | null>(null)
  const [searchDoc, setSearchDoc] = useState<BookDoc | null>(null)
  const [related, setRelated] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    workDetail(workKey)
      .then(async (detail) => {
        if (!mounted) return
        setWork(detail)
        const title = detail.title || ''
        const data = await searchBooks(title, 10)
        if (!mounted) return
        const current = data.docs.find((doc) => doc.key.includes(workKey)) || data.docs[0] || null
        setSearchDoc(current)
        setRelated(data.docs.filter((doc) => !doc.key.includes(workKey)).slice(0, 4))
      })
      .catch((error) => setError(error.message))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [workKey])

  const title = work?.title || searchDoc?.title || 'Book'
  const description = textValue(work?.description, `Explore ${title}, including bibliographic details, author pathways, subjects, publishers, and related books from Open Library.`)
  const cover = coverUrl(work?.covers?.[0] || searchDoc?.cover_i, 'L')
  const author = searchDoc?.author_name?.[0] || 'Unknown author'
  const authorKey = searchDoc?.author_key?.[0]
  const subjects = useMemo(() => (work?.subjects || searchDoc?.subject || []).filter(Boolean).slice(0, 12), [searchDoc?.subject, work?.subjects])
  const publishers = searchDoc?.publisher?.slice(0, 6) || []

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16"><div className="h-[520px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" /></div>
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-3xl font-bold">Book unavailable</h1><p className="mt-4 text-slate-600">{error}</p><Button asChild className="mt-6"><Link to="/books">Browse books</Link></Button></div>

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title={`${title} by ${author}`} description={`Discover ${title} by ${author}. Read the synopsis, explore subjects, publication details, publishers, and similar books on BookAtlas.`} canonical={`/books/${workKey}`} ogType="article" structuredData={{ '@context': 'https://schema.org', '@type': 'Book', name: title, author: { '@type': 'Person', name: author }, publisher: publishers[0], isbn: searchDoc?.isbn?.[0], datePublished: searchDoc?.first_publish_year, inLanguage: searchDoc?.language?.[0], numberOfPages: searchDoc?.number_of_pages_median }} />
      <Breadcrumbs items={[{ label: 'Books', href: '/books' }, { label: title }]} />
      <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
        <aside>
          <div className="sticky top-24 overflow-hidden rounded-3xl border bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="grid h-[480px] place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-amber-100 to-slate-200 dark:from-slate-800 dark:to-slate-950">
              {cover ? <img src={cover} alt={`Cover of ${title}`} className="h-full w-full object-cover" /> : <BookOpen className="size-20 text-slate-400" />}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><Calendar className="mb-2 size-4 text-amber-600" />First published<br /><strong>{searchDoc?.first_publish_year || work?.first_publish_date || 'Unknown'}</strong></div>
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><Star className="mb-2 size-4 text-amber-600" />Open Library rating<br /><strong>{searchDoc?.ratings_average ? searchDoc.ratings_average.toFixed(1) : 'Not rated'}</strong></div>
            </div>
          </div>
        </aside>
        <article>
          <h1 className="text-5xl font-black tracking-tight">{title}</h1>
          <p className="mt-4 text-xl text-slate-600 dark:text-slate-300">by {authorKey ? <Link className="font-semibold text-amber-700 dark:text-amber-300" to={`/authors/${slugify(author)}?key=${authorKey}`}>{author}</Link> : author}</p>
          <div className="mt-6 flex flex-wrap gap-2">{subjects.map((subject) => <Badge key={subject} variant="secondary"><Link to={`/subjects/${slugify(subject)}`}>{subject}</Link></Badge>)}</div>
          <section className="mt-10 rounded-3xl border bg-white p-6 dark:bg-slate-900">
            <h2 className="text-2xl font-bold">About this book</h2>
            <p className="mt-4 whitespace-pre-line leading-8 text-slate-700 dark:text-slate-300">{description}</p>
          </section>
          <section className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border bg-white p-6 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 text-2xl font-bold"><Building2 className="text-amber-600" />Publication details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div><dt className="font-semibold">Publishers</dt><dd className="mt-1 flex flex-wrap gap-2">{publishers.length ? publishers.map((publisher) => <Link key={publisher} className="text-amber-700 underline dark:text-amber-300" to={`/publishers/${slugify(publisher)}`}>{publisher}</Link>) : 'Not available'}</dd></div>
                <div><dt className="font-semibold">ISBN</dt><dd>{searchDoc?.isbn?.slice(0, 3).join(', ') || 'Not available'}</dd></div>
                <div><dt className="font-semibold">Median pages</dt><dd>{searchDoc?.number_of_pages_median || 'Not available'}</dd></div>
                <div><dt className="font-semibold">Languages</dt><dd className="flex items-center gap-2"><Languages className="size-4" />{searchDoc?.language?.join(', ') || 'Not available'}</dd></div>
              </dl>
            </div>
            <div className="rounded-3xl border bg-white p-6 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 text-2xl font-bold"><Link2 className="text-amber-600" />Reading paths</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">Use these links to continue through BookAtlas. Contextual links help readers understand the author’s catalog, related subjects, publisher patterns, and similar works.</p>
              <div className="mt-5 grid gap-3">
                {authorKey && <Link className="rounded-xl border p-3 font-medium hover:border-amber-500" to={`/authors/${slugify(author)}?key=${authorKey}`}>More books by {author}</Link>}
                {subjects.slice(0, 2).map((subject) => <Link key={subject} className="rounded-xl border p-3 font-medium hover:border-amber-500" to={`/subjects/${slugify(subject)}`}>Explore {subject}</Link>)}
                {searchDoc?.series?.[0] && <Link className="rounded-xl border p-3 font-medium hover:border-amber-500" to={`/series/${slugify(searchDoc.series[0])}`}>Series: {searchDoc.series[0]}</Link>}
              </div>
            </div>
          </section>
          <section className="mt-12">
            <h2 className="text-3xl font-black">Related books</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((book) => <BookCard key={book.key} book={book} />)}</div>
          </section>
          <FAQ questions={[{ question: 'Is this the only edition of this book?', answer: 'Not necessarily. BookAtlas currently opens the selected work record. Publishers may release many editions with different covers, page counts, ISBNs, and languages.' }, { question: 'Why is a detail missing?', answer: 'The Open Library record may not include that field. BookAtlas displays available data without inventing missing bibliographic facts.' }, { question: 'How are related books selected?', answer: 'Related books are based on the title and available API search context. They are discovery suggestions, not claims of identical content or authorship.' }]} />
        </article>
      </div>
    </div>
  )
}
