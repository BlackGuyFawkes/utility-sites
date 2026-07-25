import { Routes, Route, Link, Navigate } from 'react-router'
import CalculatorPage from './pages/CalculatorPage'
import { Zap } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <Zap className="h-5 w-5 text-emerald-600" />
            <span>EV Charge Cost</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<CalculatorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Efficiency figures from EPA published ratings; electricity and gas prices are regional averages for planning
          purposes. Verify your utility's actual rate and any EV/time-of-use plans before making a purchase decision.
        </div>
      </footer>
    </div>
  )
}
