import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { OIL_DB, MAKES, modelsFor } from '@/data/oildb'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, Droplets, ChevronRight } from 'lucide-react'

export default function HomePage() {
  const [q, setQ] = useState('')

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    return OIL_DB.filter(
      (o) =>
        `${o.make} ${o.model}`.toLowerCase().includes(s) ||
        o.engine.toLowerCase().includes(s) ||
        o.years.includes(s)
    ).slice(0, 12)
  }, [q])

  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight sm:text-4xl">
          <Droplets className="h-8 w-8 text-amber-600" />
          OilSpecDB
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Exact engine oil capacity, viscosity grade, and OEM specification for popular US &amp; Canadian vehicles —
          no forum digging, no manual hunting.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Find your vehicle</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-8"
              placeholder='Try "F-150", "Civic", "3.5 EcoBoost", "2021 RAV4"…'
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {hits.length > 0 && (
            <div className="mt-3 divide-y rounded-lg border">
              {hits.map((o, i) => (
                <Link
                  key={i}
                  to={`/oil/${encodeURIComponent(o.make)}/${encodeURIComponent(o.model)}`}
                  className="flex items-center justify-between px-3 py-2.5 text-sm hover:bg-muted/50"
                >
                  <span>
                    <strong>{o.years} {o.make} {o.model}</strong>{' '}
                    <span className="text-muted-foreground">{o.engine}</span>
                  </span>
                  <span className="font-medium text-amber-700 dark:text-amber-300">
                    {o.capacityQt} qt {o.viscosity}
                  </span>
                </Link>
              ))}
            </div>
          )}
          {q.trim().length >= 2 && hits.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              No match yet — the database covers the best-selling vehicles first. Browse by make below.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MAKES.map((make) => (
          <Card key={make}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{make}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1">
                {modelsFor(make).map((m) => (
                  <li key={m}>
                    <Link
                      to={`/oil/${encodeURIComponent(make)}/${encodeURIComponent(m)}`}
                      className="flex items-center justify-between rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {m}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
