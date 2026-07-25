import { useMemo, useState } from 'react'
import { US_STATES } from '@/data/taxUS'
import type { FilingStatus } from '@/data/taxUS'
import { calcUS } from '@/lib/taxcalc'
import ResultPanel from '@/components/ResultPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const QUARTERS = ['Q1: due Apr 15', 'Q2: due Jun 16', 'Q3: due Sep 15', 'Q4: due Jan 15']

export default function USCalculator() {
  const [seIncome, setSeIncome] = useState('80000')
  const [w2, setW2] = useState('0')
  const [status, setStatus] = useState<FilingStatus>('single')
  const [stateCode, setStateCode] = useState('CA')
  const [priorTax, setPriorTax] = useState('0')
  const [over150, setOver150] = useState('no')

  const result = useMemo(
    () =>
      calcUS({
        netSEIncome: parseFloat(seIncome) || 0,
        w2Wages: parseFloat(w2) || 0,
        filingStatus: status,
        stateCode,
        priorYearTax: parseFloat(priorTax) || 0,
        agiOver150k: over150 === 'yes',
      }),
    [seIncome, w2, status, stateCode, priorTax, over150]
  )

  const q = result.safeHarborQuarterly > 0 ? Math.min(result.quarterly, result.safeHarborQuarterly) : result.quarterly

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Self-Employment Tax Calculator — United States (2025)</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Federal SE tax (15.3%), income tax with the 20% QBI deduction, and your state's income tax — converted into
          quarterly estimated payments with IRS safe-harbor logic.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Your numbers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Net self-employment income (1099 / Schedule C profit)</Label>
              <Input type="number" min="0" value={seIncome} onChange={(e) => setSeIncome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>W-2 wages (you or spouse — affects Social Security cap)</Label>
              <Input type="number" min="0" value={w2} onChange={(e) => setW2(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Filing status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as FilingStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="married">Married filing jointly</SelectItem>
                  <SelectItem value="head">Head of household</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Select value={stateCode} onValueChange={setStateCode}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {US_STATES.map((s) => (
                    <SelectItem key={s.code} value={s.code}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {result.state.note && <p className="text-xs text-muted-foreground">{result.state.note}</p>}
            </div>
            <div className="space-y-2">
              <Label>Last year's total tax (for safe harbor — optional)</Label>
              <Input type="number" min="0" value={priorTax} onChange={(e) => setPriorTax(e.target.value)} />
            </div>
            {parseFloat(priorTax) > 0 && (
              <div className="space-y-2">
                <Label>Was last year's AGI over $150,000?</Label>
                <Select value={over150} onValueChange={setOver150}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no">No</SelectItem>
                    <SelectItem value="yes">Yes (110% rule applies)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        <ResultPanel
          currency="USD"
          total={result.total}
          quarterly={result.quarterly}
          safeHarborQuarterly={result.safeHarborQuarterly}
          effectiveRate={result.effectiveRate}
          lines={result.lines}
          safeHarborNote={
            (parseFloat(priorTax) || 0) === 0
              ? 'No prior-year tax entered — showing 100% of current-year estimate. Enter last year\'s tax to unlock the safe-harbor option (pay 100%/110% of last year\'s tax, whichever is less).'
              : `Safe harbor: pay the lesser of 90% of this year's tax or ${over150 === 'yes' ? '110%' : '100%'} of last year's — ${q === result.safeHarborQuarterly ? 'the safe-harbor amount is lower for you.' : 'the current-year estimate is lower for you.'}`
          }
        />
      </div>

      <section className="max-w-3xl space-y-3">
        <h2 className="text-xl font-semibold">2025 quarterly due dates</h2>
        <div className="grid gap-2 sm:grid-cols-4">
          {QUARTERS.map((label) => (
            <div key={label} className="rounded-lg border p-3 text-center">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="mt-1 font-semibold">
                {q.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          How it's computed: 92.35% of net SE income is subject to 12.4% Social Security (up to the $176,100 wage base,
          reduced by W-2 wages) plus 2.9% Medicare. Half of that is deductible. Taxable income is further reduced by
          the standard deduction and the 20% QBI deduction before federal brackets apply, then your state's brackets
          are applied. An additional 0.9% Medicare surtax applies over $200k/$250k.
        </p>
      </section>
    </div>
  )
}
