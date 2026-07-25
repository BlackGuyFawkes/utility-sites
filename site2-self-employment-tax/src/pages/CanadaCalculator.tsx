import { useMemo, useState } from 'react'
import { CA_PROVINCES } from '@/data/taxCA'
import { calcCA } from '@/lib/taxcalc'
import ResultPanel from '@/components/ResultPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const QUARTERS = ['Q1: due Mar 15', 'Q2: due Jun 15', 'Q3: due Sep 15', 'Q4: due Dec 15']

export default function CanadaCalculator() {
  const [seIncome, setSeIncome] = useState('80000')
  const [empIncome, setEmpIncome] = useState('0')
  const [prov, setProv] = useState('ON')
  const [priorTax, setPriorTax] = useState('0')

  const result = useMemo(
    () =>
      calcCA({
        netSEIncome: parseFloat(seIncome) || 0,
        employmentIncome: parseFloat(empIncome) || 0,
        provinceCode: prov,
        priorYearTax: parseFloat(priorTax) || 0,
      }),
    [seIncome, empIncome, prov, priorTax]
  )

  const q = result.safeHarborQuarterly > 0 ? Math.min(result.quarterly, result.safeHarborQuarterly) : result.quarterly

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Self-Employment Tax Calculator — Canada (2025)</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          CPP contributions (both halves — 11.9% up to $71,300, plus CPP2), federal tax, and your province's tax —
          converted into CRA quarterly instalments.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Your numbers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Net self-employment income (business/professional income)</Label>
              <Input type="number" min="0" value={seIncome} onChange={(e) => setSeIncome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>T4 employment income (if any)</Label>
              <Input type="number" min="0" value={empIncome} onChange={(e) => setEmpIncome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Province / territory</Label>
              <Select value={prov} onValueChange={setProv}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CA_PROVINCES.map((p) => (
                    <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {result.province.note && <p className="text-xs text-muted-foreground">{result.province.note}</p>}
            </div>
            <div className="space-y-2">
              <Label>Last year's net tax owing (optional — for instalment comparison)</Label>
              <Input type="number" min="0" value={priorTax} onChange={(e) => setPriorTax(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <ResultPanel
          currency="CAD"
          total={result.total}
          quarterly={result.quarterly}
          safeHarborQuarterly={result.safeHarborQuarterly}
          effectiveRate={result.effectiveRate}
          lines={result.lines}
          safeHarborNote={
            result.total < 3000
              ? 'Estimated net tax owing is under $3,000 — CRA generally will not require quarterly instalments. Pay when you file.'
              : 'Net tax owing exceeds $3,000 — CRA will send instalment reminders. Pay the lesser of the current-year estimate or the prior-year option to avoid instalment interest.'
          }
        />
      </div>

      <section className="max-w-3xl space-y-3">
        <h2 className="text-xl font-semibold">2025 CRA instalment due dates</h2>
        <div className="grid gap-2 sm:grid-cols-4">
          {QUARTERS.map((label) => (
            <div key={label} className="rounded-lg border p-3 text-center">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="mt-1 font-semibold">
                {q.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })}
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          How it's computed: self-employed Canadians pay both halves of CPP — 11.9% on earnings between $3,500 and
          $71,300, plus 8% CPP2 between $71,300 and $81,200. Half of CPP is deductible from income; the other half
          earns a 15% credit. Federal and provincial brackets then apply after the basic personal amount. Instalments
          are required when net tax owing exceeds $3,000 ($1,800 in Quebec).
        </p>
      </section>
    </div>
  )
}
