import { Routes, Route, Link, NavLink, Navigate } from 'react-router'
import USCalculator from './pages/USCalculator'
import CanadaCalculator from './pages/CanadaCalculator'
import { Calculator } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/us" className="flex items-center gap-2 font-bold">
            <Calculator className="h-5 w-5 text-blue-600" />
            <span>SE Tax Estimator</span>
          </Link>
          <nav className="flex gap-1">
            <NavLink
              to="/us"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:bg-muted'}`
              }
            >
              United States
            </NavLink>
            <NavLink
              to="/canada"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:bg-muted'}`
              }
            >
              Canada
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/us" replace />} />
          <Route path="/us" element={<USCalculator />} />
          <Route path="/canada" element={<CanadaCalculator />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          2025 figures from published IRS and CRA schedules. Estimates are for planning only and are not tax, legal, or
          accounting advice. State/provincial models are simplified; credits, surtaxes, and local taxes may change your
          actual liability. Consult a qualified tax professional.
        </div>
      </footer>
    </div>
  )
}
