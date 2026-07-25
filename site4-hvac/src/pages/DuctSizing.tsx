import { useMemo, useState } from 'react'
import { roundDuctDia, sizeUpRound, rectForRound, STANDARD_ROUND, ductCfm } from '@/lib/duct'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Circle, RectangleHorizontal } from 'lucide-react'

export default function DuctSizing() {
  const [cfm, setCfm] = useState('400')
  const [fr, setFr] = useState('0.1')
  const [sideA, setSideA] = useState('8')

  const q = Math.max(1, parseFloat(cfm) || 0)
  const fric = Math.max(0.03, parseFloat(fr) || 0.1)
  const a = Math.max(3, parseFloat(sideA) || 8)

  const r = useMemo(() => {
    const diaExact = roundDuctDia(q, fric)
    const diaStd = sizeUpRound(diaExact)
    const rectB = rectForRound(diaStd, a)
    return { diaExact, diaStd, rectB }
  }, [q, fric, a])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Duct Size Calculator (Equal Friction)</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          The ductulator wheel as a web tool: CFM in → round duct size and rectangular equivalents out, at your
          friction rate.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Inputs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Airflow (CFM)</Label>
              <Input type="number" min="1" value={cfm} onChange={(e) => setCfm(e.target.value)} />
              <p className="text-xs text-muted-foreground">Rule of thumb: 400 CFM per ton of cooling.</p>
            </div>
            <div className="space-y-2">
              <Label>Friction rate (in. w.g. per 100 ft)</Label>
              <Select value={fr} onValueChange={setFr}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0.05">0.05 — quiet / long runs</SelectItem>
                  <SelectItem value="0.08">0.08 — low-velocity design</SelectItem>
                  <SelectItem value="0.1">0.1 — standard residential</SelectItem>
                  <SelectItem value="0.15">0.15 — tight spaces (check static)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Rectangular: fixed side (in)</Label>
              <Select value={sideA} onValueChange={setSideA}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {[6, 8, 10, 12, 14, 16, 18, 20, 24].map((s) => (
                    <SelectItem key={s} value={String(s)}>{s} in (joist/depth constraint)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-sky-600/40">
          <CardHeader>
            <CardTitle>Duct size for {q} CFM @ {fric} FR</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-sky-50 p-4 text-center dark:bg-sky-950/40">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <Circle className="h-3.5 w-3.5" /> Round duct
                </div>
                <div className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-300">{r.diaStd}"</div>
                <div className="text-xs text-muted-foreground">exact: {r.diaExact.toFixed(1)}"</div>
              </div>
              <div className="rounded-lg bg-sky-50 p-4 text-center dark:bg-sky-950/40">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <RectangleHorizontal className="h-3.5 w-3.5" /> Rectangular
                </div>
                <div className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-300">
                  {r.rectB ? `${a}" × ${r.rectB}"` : `> ${a}" × 60"`}
                </div>
                <div className="text-xs text-muted-foreground">equivalent airflow</div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Round size</th>
                    <th className="px-3 py-2 text-left font-medium">Max CFM @ {fric} FR</th>
                  </tr>
                </thead>
                <tbody>
                  {STANDARD_ROUND.map((d) => {
                    const cap = ductCfm(d, fric)
                    const active = d === r.diaStd
                    return (
                      <tr key={d} className={`border-t ${active ? 'bg-sky-50 font-semibold dark:bg-sky-950/40' : ''}`}>
                        <td className="px-3 py-1.5">{d}"</td>
                        <td className="px-3 py-1.5">{Math.round(cap)} CFM</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground">
              Equal-friction method (FR = 0.109136 · CFM^1.9 ÷ d^5.02). Rectangular equivalents use the standard
              equivalent-round formula. Check total external static pressure against blower data before finalizing.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
