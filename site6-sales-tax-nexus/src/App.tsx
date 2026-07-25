import { Routes, Route, Link, NavLink, Navigate } from 'react-router'
import NexusChecker from './pages/NexusChecker'
import RateCalculator from './pages/RateCalculator'
import { Receipt } from 'lucide-react'

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/nexus" className="flex items-center gap-2 font-bold">
            <Receipt className="h-5 w-5 text-blue-600" />
            <span>NexusCheck</span>
          </Link>
          <nav className="flex gap-1">
            <NavLink
              to="/nexus"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:bg-muted'}`
              }
            >
              Nexus Checker
            </NavLink>
            <NavLink
              to="/rates"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:bg-muted'}`
              }
            >
              Rate Calculator
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/nexus" replace />} />
          <Route path="/nexus" element={<NexusChecker />} />
          <Route path="/rates" element={<RateCalculator />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Threshold and rate data compiled from published state DOR schedules (2025). Sales tax rules change frequently
          — this tool is informational only, not tax or legal advice. Verify with each state's Department of Revenue or
          a sales tax professional before registering or collecting.
        </div>
      </footer>
    </div>
  )
}
