import { BookOpen, Star } from 'lucide-react'
import { Link } from 'react-router'
import { coverUrl, workId } from '@/lib/api'
import type { BookDoc } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function BookCard({ book }: { book: BookDoc }) {
  const id = workId(book.key)
  const cover = coverUrl(book.cover_i)
  return (
    <Card className="group h-full overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <CardContent className="p-4">
        <Link to={`/books/${id}`} className="block">
          <div className="grid h-56 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900">
            {cover ? <img src={cover} alt={`Cover of ${book.title}`} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" /> : <BookOpen className="size-12 text-slate-400" />}
          </div>
          <h2 className="mt-4 line-clamp-2 text-lg font-bold leading-snug">{book.title}</h2>
        </Link>
        <p className="mt-1 line-clamp-1 text-sm text-slate-600 dark:text-slate-400">{book.author_name?.[0] || 'Unknown author'}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {book.first_publish_year && <Badge variant="secondary">{book.first_publish_year}</Badge>}
          {book.ratings_average && <Badge variant="outline"><Star className="mr-1 size-3 fill-amber-500 text-amber-500" />{book.ratings_average.toFixed(1)}</Badge>}
        </div>
      </CardContent>
    </Card>
  )
}
