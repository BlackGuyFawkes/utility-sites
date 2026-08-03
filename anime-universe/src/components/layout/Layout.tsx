import { Clapperboard, Menu, Moon, Search, Sparkles, Sun } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

const links = [['Anime', '/anime'], ['Characters', '/characters'], ['Seasonal', '/season/2026/summer'], ['Genres', '/genres/action'], ['About', '/about']] as const

export default function Layout() {
  const [query, setQuery] = useState('')
  const [dark, setDark] = useState(false)
  const navigate = useNavigate()
  useEffect(() => { const stored = localStorage.getItem('animeuniverse-theme'); setDark(stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches) }, [])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('animeuniverse-theme', dark ? 'dark' : 'light') }, [dark])
  function submit(event: FormEvent) { event.preventDefault(); if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`) }
  return <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
    <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur dark:bg-zinc-950/90"><div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
      <Link to="/" className="flex min-h-11 items-center gap-2 text-xl font-black"><span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-cyan-400 text-white"><Sparkles /></span>AnimeUniverse</Link>
      <nav className="ml-5 hidden items-center gap-1 lg:flex" aria-label="Primary navigation">{links.slice(0,4).map(([label, href]) => <NavLink key={href} to={href} className={({isActive}) => `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-200' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900'}`}>{label}</NavLink>)}</nav>
      <form onSubmit={submit} className="ml-auto hidden max-w-md flex-1 md:flex" role="search"><div className="relative w-full"><Search className="absolute left-3 top-3 size-4 text-zinc-400" /><Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 rounded-xl pl-9" placeholder="Search anime, characters, voice actors…" /></div></form>
      <Button variant="ghost" size="icon" className="size-11" onClick={() => setDark(!dark)} aria-label="Toggle dark mode">{dark ? <Sun /> : <Moon />}</Button>
      <Sheet><SheetTrigger asChild><Button variant="outline" size="icon" className="size-11 lg:hidden" aria-label="Open menu"><Menu /></Button></SheetTrigger><SheetContent><div className="mt-10 grid gap-3"><form onSubmit={submit}><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search anime" className="h-11" /></form>{links.map(([label, href]) => <Link key={href} className="rounded-lg p-3 text-lg font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900" to={href}>{label}</Link>)}</div></SheetContent></Sheet>
    </div></header>
    <main><Outlet /></main>
    <footer className="border-t bg-white dark:bg-zinc-950"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
      <div className="md:col-span-2"><div className="flex items-center gap-2 text-xl font-black"><Clapperboard className="text-fuchsia-500" />AnimeUniverse</div><p className="mt-4 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">A searchable anime atlas connecting series, characters, studios, genres, and seasonal charts through public Jikan API data.</p></div>
      <div><h2 className="font-bold">Explore</h2><ul className="mt-4 space-y-3 text-sm text-zinc-600 dark:text-zinc-400"><li><Link to="/anime">Top anime</Link></li><li><Link to="/characters">Top characters</Link></li><li><Link to="/season/2026/summer">Seasonal chart</Link></li><li><Link to="/genres/action">Action genre</Link></li></ul></div>
      <div><h2 className="font-bold">Company</h2><ul className="mt-4 space-y-3 text-sm text-zinc-600 dark:text-zinc-400"><li><Link to="/about">About</Link></li><li><Link to="/contact">Contact</Link></li><li><Link to="/privacy-policy">Privacy Policy</Link></li><li><Link to="/terms">Terms of Service</Link></li><li><Link to="/cookie-policy">Cookie Policy</Link></li><li><Link to="/disclaimer">Disclaimer</Link></li></ul></div>
    </div><div className="border-t py-5 text-center text-sm text-zinc-500">© 2026 AnimeUniverse. Data courtesy of Jikan and MyAnimeList.</div></footer>
  </div>
}
