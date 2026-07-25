import { Routes, Route, Link, NavLink } from 'react-router'
import Home from './pages/Home'
import MaterialPage from './pages/MaterialPage'
import { MATERIALS } from '@/data/materials'
import { Sprout } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <Sprout className="h-5 w-5 text-emerald-600" />
            <span className="hidden sm:inline">LandscapeEstimator</span>
          </Link>
          <nav className="flex flex-1 gap-1 overflow-x-auto">
            {MATERIALS.map((m) => (
              <NavLink
                key={m.id}
                to={`/${m.id}`}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition ${
                    isActive ? 'bg-emerald-600 text-white' : 'text-muted-foreground hover:bg-muted'
                  }`
                }
              >
                {m.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          {MATERIALS.map((m) => (
            <Route key={m.id} path={`/${m.id}`} element={<MaterialPage materialId={m.id} />} />
          ))}
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Estimates are for planning purposes only. Material densities, coverage, and prices vary by supplier and
          region — confirm with local suppliers before ordering.
        </div>
      </footer>
    </div>
  )
}
