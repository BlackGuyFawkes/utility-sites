import { Routes, Route, Link, NavLink, Navigate } from 'react-router'
import PtChart from './pages/PtChart'
import DuctSizing from './pages/DuctSizing'
import CfmTonnage from './pages/CfmTonnage'
import Superheat from './pages/Superheat'
import { Fan } from 'lucide-react'

const NAV = [
  { to: '/pt-chart', label: 'PT Chart' },
  { to: '/duct-sizing', label: 'Duct Sizing' },
  { to: '/cfm-tonnage', label: 'CFM ↔ Tonnage' },
  { to: '/superheat', label: 'Superheat/Subcool' },
]

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/pt-chart" className="flex items-center gap-2 font-bold">
            <Fan className="h-5 w-5 text-sky-600" />
            <span>HVAC Reference</span>
          </Link>
          <nav className="flex flex-1 gap-1 overflow-x-auto">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition ${
                    isActive ? 'bg-sky-600 text-white' : 'text-muted-foreground hover:bg-muted'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/pt-chart" replace />} />
          <Route path="/pt-chart" element={<PtChart />} />
          <Route path="/duct-sizing" element={<DuctSizing />} />
          <Route path="/cfm-tonnage" element={<CfmTonnage />} />
          <Route path="/superheat" element={<Superheat />} />
        </Routes>
      </main>
      <footer className="border-t py-6">
        <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
          Field reference tool. PT data compiled from published charts and interpolated; duct sizing uses the standard
          equal-friction method. Always verify against manufacturer data and applicable codes before charging or
          installing equipment.
        </div>
      </footer>
    </div>
  )
}
