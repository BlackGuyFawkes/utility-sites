import { BookOpen, Library, Menu, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

const links = [
  ['Books', '/books'],
  ['Authors', '/authors/agatha-christie'],
  ['Subjects', '/subjects/fantasy'],
  ['Series', '/series/harry-potter'],
  ['About', '/about'],
] as const

export default function Layout() {
  const [query, setQuery] = useState('')
  const [dark, setDark] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const stored = localStorage.getItem('bookatlas-theme')
    const prefers = window.matchMedia('(prefers-color-scheme: dark)').matches
    setDark(stored ? stored === 'dark' : prefers)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('bookatlas-theme', dark ? 'dark' : 'light')
  }, [dark])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex min-h-11 items-center gap-2 font-bold tracking-tight">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-500 text-slate-950"><BookOpen /></span>
            <span className="text-xl">BookAtlas</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {links.slice(0, 4).map(([label, href]) => (
              <NavLink key={href} to={href} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'}`}>{label}</NavLink>
            ))}
          </nav>
          <form onSubmit={submit} className="ml-auto hidden max-w-md flex-1 md:flex" role="search">
            <div className="relative w-full">
              <Search className="absolute left-3 top-3 size-4 text-slate-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 rounded-xl pl-9" placeholder="Search books, authors, publishers…" aria-label="Search BookAtlas" />
            </div>
          </form>
          <Button variant="ghost" size="icon" className="size-11" onClick={() => setDark(!dark)} aria-label="Toggle dark mode">
            {dark ? <Sun /> : <Moon />}
          </Button>
          <Sheet>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="size-11 lg:hidden" aria-label="Open menu"><Menu /></Button></SheetTrigger>
            <SheetContent>
              <div className="mt-10 grid gap-3">
                <form onSubmit={submit} className="relative">
                  <Search className="absolute left-3 top-3 size-4 text-slate-400" />
                  <Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 pl-9" placeholder="Search books" />
                </form>
                {links.map(([label, href]) => <Link key={href} className="rounded-lg p-3 text-lg font-medium hover:bg-slate-100 dark:hover:bg-slate-900" to={href}>{label}</Link>)}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="border-t bg-white dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-xl font-bold"><Library className="text-amber-600" />BookAtlas</div>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">A bibliographic atlas for readers, researchers, students, and curious browsers. Explore books through authors, subjects, series, publishers, and edition-level metadata from Open Library.</p>
          </div>
          <div>
            <h2 className="font-semibold">Explore</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/books">Book browse</Link></li>
              <li><Link to="/subjects/history">History books</Link></li>
              <li><Link to="/series/dune">Dune series</Link></li>
              <li><Link to="/publishers/penguin-books">Publisher page</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-semibold">Company</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/cookie-policy">Cookie Policy</Link></li>
              <li><Link to="/disclaimer">Disclaimer</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t px-4 py-5 text-center text-sm text-slate-500">© 2026 BookAtlas. Bibliographic data courtesy of Open Library.</div>
      </footer>
    </div>
  )
}
