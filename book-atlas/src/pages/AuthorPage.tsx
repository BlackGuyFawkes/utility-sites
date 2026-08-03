import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { BookCard } from '@/components/content/BookCard'
import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'
import { Badge } from '@/components/ui/badge'
import { authorDetail, authorWorks, textValue } from '@/lib/api'
import type { AuthorDetail, BookDoc } from '@/lib/types'

export default function AuthorPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const key = params.get('key') || 'OL27695A'
  const [author, setAuthor] = useState<AuthorDetail | null>(null)
  const [books, setBooks] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState(true)
  const name = author?.name || slug.split('-').map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ')

  useEffect(() => {
    setLoading(true)
    Promise.all([authorDetail(key), authorWorks(key, 12)])
      .then(([profile, works]) => { setAuthor(profile); setBooks(works) })
      .catch(() => setAuthor(null))
      .finally(() => setLoading(false))
  }, [key])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Seo title={`${name} | Author Profile & Bibliography`} description={`Explore ${name} on BookAtlas, including biography, bibliography, publication dates, subjects, and related books.`} canonical={`/authors/${slug}`} ogType="article" structuredData={{ '@context': 'https://schema.org', '@type': 'Person', name, birthDate: author?.birth_date, deathDate: author?.death_date, description: textValue(author?.bio) }} />
      <Breadcrumbs items={[{ label: 'Authors' }, { label: name }]} />
      {loading ? <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" /> : (
        <>
          <section className="grid gap-8 rounded-3xl border bg-white p-8 dark:bg-slate-900 md:grid-cols-[220px_1fr]">
            <div className="grid size-52 place-items-center overflow-hidden rounded-full bg-amber-100 dark:bg-slate-800">{author?.photos?.[0] ? <img src={`https://covers.openlibrary.org/a/id/${author.photos[0]}-L.jpg`} alt={`Portrait of ${name}`} className="h-full w-full object-cover" /> : <span className="text-6xl font-black text-amber-600">{name[0]}</span>}</div>
            <div>
              <h1 className="text-5xl font-black tracking-tight">{name}</h1>
              <div className="mt-4 flex flex-wrap gap-2"><Badge>{author?.birth_date || 'Birth date unavailable'}</Badge>{author?.death_date && <Badge variant="outline">{author.death_date}</Badge>}</div>
              <p className="mt-6 max-w-4xl whitespace-pre-line leading-8 text-slate-700 dark:text-slate-300">{textValue(author?.bio, `${name} is represented in the Open Library catalog. This author profile gathers available biographical information and connects it to a browsable bibliography so readers can explore publication history and related works.`)}</p>
              {author?.alternate_names?.length ? <p className="mt-4 text-sm text-slate-500"><strong>Also credited as:</strong> {author.alternate_names.slice(0, 5).join(', ')}</p> : null}
            </div>
          </section>
          <section className="mt-12">
            <h2 className="text-3xl font-black">Bibliography</h2>
            <p className="mt-3 max-w-3xl text-slate-600 dark:text-slate-400">Open a work to compare subjects, publishers, descriptions, and related books. Work records may consolidate multiple editions.</p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{books.map((book) => <BookCard key={book.key} book={{ ...book, cover_i: book.cover_id }} />)}</div>
          </section>
          <FAQ questions={[{ question: 'Is this a complete bibliography?', answer: 'It is the bibliography currently available from Open Library for this author identifier. Pseudonyms, editions, translations, and newly added records may appear separately.' }, { question: 'Where does the biography come from?', answer: 'Biographical text and dates come from the public Open Library author record when available. Missing fields are not invented by BookAtlas.' }, { question: 'Can I suggest an author correction?', answer: 'Yes. Use the contact page and provide the author profile URL plus a reliable source for the proposed correction.' }]} />
        </>
      )}
    </div>
  )
}
