import { Routes, Route, Link } from 'react-router'
import HomePage from './pages/HomePage'
import ModelPage from './pages/ModelPage'
import { Droplets } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <Droplets className="h-5 w-5 text-amber-600" />
            <span>OilSpecDB</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/oil/:make/:model" element={<ModelPage />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Specifications compiled from published owner manual and OEM service data; capacities are with filter and
          approximate. Your owner's manual and dipstick are the final authority. OilSpecDB is not affiliated with any
          vehicle manufacturer.
        </div>
      </footer>
    </div>
  )
}
