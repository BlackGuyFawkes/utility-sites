import { useMemo, useState } from 'react'
import { NEXUS_STATES } from '@/data/nexus'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calculator } from 'lucide-react'

export default function RateCalculator() {
  const [code, setCode] = useState('CA')
  const [amount, setAmount] = useState('100')
  const [local, setLocal] = useState<'state' | 'avg' | 'max'>('avg')

  const s = NEXUS_STATES.find((x) => x.code === code) ?? NEXUS_STATES[0]
  const amt = Math.max(0, parseFloat(amount) || 0)

  const r = useMemo(() => {
    const rate = local === 'state' ? s.stateRate : local === 'avg' ? s.stateRate + s.avgLocalRate : s.maxLocalRate
    const tax = amt * rate
    return { rate, tax, total: amt + tax }
  }, [s, amt, local])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Sales Tax Rate Calculator</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          State base rate, average combined rate, and highest typical combined rate for every sales-tax state — with a
          quick tax-amount calculator.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick calculation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>State</Label>
              <Select value={code} onValueChange={setCode}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {NEXUS_STATES.map((x) => (
                    <SelectItem key={x.code} value={x.code}>{x.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sale amount (before tax)</Label>
              <Input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Rate basis</Label>
              <Select value={local} onValueChange={(v) => setLocal(v as typeof local)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="state">State base rate only ({(s.stateRate * 100).toFixed(2)}%)</SelectItem>
                  <SelectItem value="avg">Average combined ({((s.stateRate + s.avgLocalRate) * 100).toFixed(2)}%)</SelectItem>
                  <SelectItem value="max">Highest typical combined ({(s.maxLocalRate * 100).toFixed(2)}%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg bg-blue-50 p-4 text-center dark:bg-blue-950/40">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Calculator className="h-3.5 w-3.5" /> Tax on ${amt.toLocaleString()}
              </div>
              <div className="mt-1 text-2xl font-bold text-blue-700 dark:text-blue-300">
                ${r.tax.toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground">
                {(r.rate * 100).toFixed(2)}% · total with tax ${r.total.toFixed(2)}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Local rates vary by city/county — for exact ZIP-level rates use the state DOR lookup or a rate API. This
              tool is for planning and pricing.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All state rates at a glance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[480px] overflow-y-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">State</th>
                    <th className="px-3 py-2 text-right font-medium">State</th>
                    <th className="px-3 py-2 text-right font-medium">Avg comb.</th>
                    <th className="px-3 py-2 text-right font-medium">Max comb.</th>
                  </tr>
                </thead>
                <tbody>
                  {NEXUS_STATES.map((x) => (
                    <tr key={x.code} className={`border-t ${x.code === code ? 'bg-blue-50 font-medium dark:bg-blue-950/40' : ''}`}>
                      <td className="px-3 py-1.5">{x.name}</td>
                      <td className="px-3 py-1.5 text-right">{(x.stateRate * 100).toFixed(2)}%</td>
                      <td className="px-3 py-1.5 text-right">{((x.stateRate + x.avgLocalRate) * 100).toFixed(2)}%</td>
                      <td className="px-3 py-1.5 text-right">{(x.maxLocalRate * 100).toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
