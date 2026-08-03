import { Link } from 'react-router'
import { Seo } from '@/components/seo/Seo'
import { Button } from '@/components/ui/button'

export default function NotFound(){ return <div className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center"><Seo title="Page Not Found" description="The requested AnimeUniverse page could not be found. Browse anime, characters, genres, or return to the homepage." canonical="/404" /><p className="text-sm font-black uppercase tracking-[0.3em] text-fuchsia-500">404</p><h1 className="mt-4 text-5xl font-black">This timeline does not exist.</h1><p className="mt-4 max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">The page may have moved, the record may be unavailable, or the address may contain a typo.</p><div className="mt-8 flex gap-3"><Button asChild><Link to="/">Go home</Link></Button><Button asChild variant="outline"><Link to="/anime">Browse anime</Link></Button></div></div> }
