import { useMemo, useState } from 'react'
import { THREADS } from '@/data/threads'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'

const SERIES = ['All', 'UNC', 'UNF', 'Metric', 'NPT'] as const

export default function TapDrill() {
  const [q, setQ] = useState('')
  const [series, setSeries] = useState<(typeof SERIES)[number]>('All')

  const rows = useMemo(
    () =>
      THREADS.filter(
        (t) =>
          (series === 'All' || t.series === series) &&
          t.designation.toLowerCase().includes(q.toLowerCase().replace('*', '×'))
      ),
    [q, series]
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tap Drill Chart — UNC · UNF · Metric · NPT</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Tap drill, clearance drill, and thread percentage for every common thread — inch and metric side by side.
          NPT sizes included (the table most charts skip).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-8"
                placeholder='Search e.g. "1/4-20" or "M8"'
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="flex gap-1">
              {SERIES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSeries(s)}
                  className={`rounded-md px-3 py-1.5 text-sm transition ${
                    series === s ? 'bg-amber-600 text-white' : 'bg-muted hover:bg-muted/70'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Thread</th>
                  <th className="px-3 py-2 text-left font-medium">Series</th>
                  <th className="px-3 py-2 text-left font-medium">Tap drill</th>
                  <th className="px-3 py-2 text-left font-medium">Decimal (in)</th>
                  <th className="px-3 py-2 text-left font-medium">Clearance drill</th>
                  <th className="px-3 py-2 text-left font-medium">% Thread</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.designation} className="border-t hover:bg-muted/40">
                    <td className="px-3 py-2 font-medium">{t.designation}</td>
                    <td className="px-3 py-2 text-muted-foreground">{t.series}</td>
                    <td className="px-3 py-2 font-semibold text-amber-700 dark:text-amber-300">{t.tapDrill}</td>
                    <td className="px-3 py-2">{t.tapDrillIn.toFixed(4)}</td>
                    <td className="px-3 py-2">{t.clearanceDrill ?? '—'}</td>
                    <td className="px-3 py-2">{t.threadPct > 0 ? `${t.threadPct}%` : 'Tapered'}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                      No threads match — try "M10", "3/8", or "NPT".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            ~75% thread is standard for general work (full strength with lower tapping torque). For aluminum and deep
            holes, a larger drill (65–70% thread) reduces tap breakage. NPT tap drills produce a tapered thread —
            always seal with PTFE tape or pipe dope. Data: ASME B1.1 / B1.20.1 published tables.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
