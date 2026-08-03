import { Link } from 'react-router'
import { Seo } from '@/components/seo/Seo'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <Seo title="Page Not Found" description="The requested BookAtlas page could not be found. Browse books, authors, subjects, or return to the homepage." canonical="/404" />
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-600">404</p>
      <h1 className="mt-4 text-5xl font-black">This shelf is empty.</h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">The page may have moved, the record may be unavailable, or the address may contain a typo. Try searching the atlas or returning to a main collection.</p>
      <div className="mt-8 flex gap-3"><Button asChild><Link to="/">Go home</Link></Button><Button asChild variant="outline"><Link to="/books">Browse books</Link></Button></div>
    </div>
  )
}
