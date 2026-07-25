import { Routes, Route, Link, NavLink, Navigate } from 'react-router'
import SpeedsFeeds from './pages/SpeedsFeeds'
import TapDrill from './pages/TapDrill'
import { Wrench } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/speeds-feeds" className="flex items-center gap-2 font-bold">
            <Wrench className="h-5 w-5 text-amber-600" />
            <span>ShopReference</span>
          </Link>
          <nav className="flex gap-1">
            <NavLink
              to="/speeds-feeds"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-amber-600 text-white' : 'text-muted-foreground hover:bg-muted'}`
              }
            >
              Speeds &amp; Feeds
            </NavLink>
            <NavLink
              to="/tap-drill"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-amber-600 text-white' : 'text-muted-foreground hover:bg-muted'}`
              }
            >
              Tap Drill Chart
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/speeds-feeds" replace />} />
          <Route path="/speeds-feeds" element={<SpeedsFeeds />} />
          <Route path="/tap-drill" element={<TapDrill />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Reference data from published Machinery's Handbook / ASME tables. All values are starting points — verify
          against your tooling manufacturer's recommendations, especially for exotic alloys.
        </div>
      </footer>
    </div>
  )
}
