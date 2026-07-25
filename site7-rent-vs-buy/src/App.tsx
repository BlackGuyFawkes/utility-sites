import { Routes, Route, Link, Navigate } from 'react-router'
import RentBuyPage from './pages/RentBuyPage'
import { Scale } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <Scale className="h-5 w-5 text-emerald-600" />
            <span>Rent vs. Buy — North America</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<RentBuyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Estimates for planning only — not financial advice. Closing cost and transfer tax figures are simplified from
          published schedules (2025); rebates, exemptions, and municipal surcharges may differ. Consult a mortgage
          professional and real estate lawyer before making a purchase decision.
        </div>
      </footer>
    </div>
  )
}
