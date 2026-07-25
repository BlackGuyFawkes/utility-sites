import { useMemo, useState } from 'react'
import { CA_REGIONS, US_STATES_CLOSING, cmhcPremium } from '@/data/closing'
import { simulate } from '@/lib/rentbuy'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Home, KeyRound, Scale } from 'lucide-react'

export default function RentBuyPage() {
  const [country, setCountry] = useState<'CA' | 'US'>('CA')
  const [regionCode, setRegionCode] = useState('ON-TOR')
  const [usCode, setUsCode] = useState('US-AVG')
  const [price, setPrice] = useState('700000')
  const [downPct, setDownPct] = useState('10')
  const [rate, setRate] = useState('4.5')
  const [rent, setRent] = useState('2600')
  const [appreciation, setAppreciation] = useState('3')
  const [rentGrowth, setRentGrowth] = useState('2.5')
  const [propTax, setPropTax] = useState('0.8')
  const [fthb, setFthb] = useState('yes')
  const [horizon, setHorizon] = useState('15')

  const p = parseFloat(price) || 0
  const dp = parseFloat(downPct) || 0
  const isCA = country === 'CA'
  const cur = isCA ? 'CAD' : 'USD'
  const fmt = (n: number) =>
    n.toLocaleString(isCA ? 'en-CA' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 })

  const caRegion = CA_REGIONS.find((r) => r.code === regionCode) ?? CA_REGIONS[0]
  const usRegion = US_STATES_CLOSING.find((r) => r.code === usCode) ?? US_STATES_CLOSING[0]

  const r = useMemo(() => {
    const principal = p * (1 - dp / 100)
    const cmhc = isCA ? cmhcPremium(dp, principal) : 0
    let transfer = 0
    let flat = 0
    let transferNote = ''
    let fthbNote = ''
    if (isCA) {
      const raw = caRegion.transferTax(p)
      const relief = fthb === 'yes' ? caRegion.fthbRelief(p, raw) : 0
      transfer = raw - relief
      flat = caRegion.flatClosing
      transferNote = caRegion.transferNote
      fthbNote = caRegion.fthbNote
    } else {
      transfer = p * usRegion.transferRate
      flat = 3500
      transferNote = usRegion.note ?? ''
    }
    const res = simulate({
      country,
      price: p,
      downPct: dp,
      ratePct: parseFloat(rate) || 0,
      termYears: isCA ? 25 : 30,
      monthlyRent: parseFloat(rent) || 0,
      rentGrowthPct: parseFloat(rentGrowth) || 0,
      appreciationPct: parseFloat(appreciation) || 0,
      maintenancePct: 1,
      propertyTaxPct: parseFloat(propTax) || 0,
      transferTax: transfer,
      flatClosing: flat,
      cmhcPremium: cmhc,
      pmiAnnualPct: 0.5,
      sellingCostPct: 5,
      investReturnPct: 4,
      horizonYears: parseInt(horizon) || 15,
    })
    return { ...res, transfer, flat, cmhc, transferNote, fthbNote }
  }, [country, caRegion, usRegion, p, dp, rate, rent, rentGrowth, appreciation, propTax, fthb, horizon, isCA])

  const finalRow = r.rows[r.rows.length - 1]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Rent vs. Buy Calculator — Canada &amp; US</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Includes what generic calculators skip: provincial/state land transfer taxes (Toronto's double tax, BC PTT),
          CMHC insurance tiers, first-time buyer rebates, PMI, selling costs, and opportunity cost — then finds your
          break-even year.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Your scenario</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Country</Label>
                <Select value={country} onValueChange={(v) => setCountry(v as 'CA' | 'US')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CA">Canada</SelectItem>
                    <SelectItem value="US">United States</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {isCA ? (
                <div className="space-y-2">
                  <Label>Province / city</Label>
                  <Select value={regionCode} onValueChange={setRegionCode}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-72">
                      {CA_REGIONS.map((x) => (
                        <SelectItem key={x.code} value={x.code}>{x.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>State</Label>
                  <Select value={usCode} onValueChange={setUsCode}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-72">
                      {US_STATES_CLOSING.map((x) => (
                        <SelectItem key={x.code} value={x.code}>{x.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Home price ({cur})</Label>
                <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Down payment (%)</Label>
                <Input type="number" min="5" max="50" value={downPct} onChange={(e) => setDownPct(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Mortgage rate (%)</Label>
                <Input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Monthly rent ({cur})</Label>
                <Input type="number" min="0" value={rent} onChange={(e) => setRent(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Home appreciation (%/yr)</Label>
                <Input type="number" step="0.5" value={appreciation} onChange={(e) => setAppreciation(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Rent growth (%/yr)</Label>
                <Input type="number" step="0.5" value={rentGrowth} onChange={(e) => setRentGrowth(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Property tax (%/yr)</Label>
                <Input type="number" step="0.1" value={propTax} onChange={(e) => setPropTax(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Compare over (years)</Label>
                <Select value={horizon} onValueChange={setHorizon}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[5, 10, 15, 20, 25].map((y) => (
                      <SelectItem key={y} value={String(y)}>{y} years</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {isCA && (
              <div className="space-y-2">
                <Label>First-time buyer?</Label>
                <Select value={fthb} onValueChange={setFthb}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes — apply rebates/exemptions</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-3">
          <Card className="border-emerald-600/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5" /> Verdict
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-emerald-50 p-4 text-center dark:bg-emerald-950/40">
                {r.breakEvenYear ? (
                  <>
                    <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">
                      Buying wins after year {r.breakEvenYear}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Stay shorter than that and renting is cheaper in this scenario.
                    </p>
                  </>
                ) : (
                  <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                    Renting stays cheaper over {horizon} years
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Home className="h-3.5 w-3.5" /> Monthly owning cost
                  </div>
                  <div className="mt-1 text-xl font-bold">{fmt(r.monthlyOwnCost)}</div>
                  <div className="text-xs text-muted-foreground">mortgage {fmt(r.monthlyMortgage)} + tax + maintenance + insurance{!isCA && dp < 20 ? ' + PMI' : ''}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <KeyRound className="h-3.5 w-3.5" /> Upfront cash needed
                  </div>
                  <div className="mt-1 text-xl font-bold">{fmt(r.upfrontCost)}</div>
                  <div className="text-xs text-muted-foreground">
                    down {fmt(r.downPayment)} + transfer {fmt(r.transfer)} + closing {fmt(r.flat)}
                  </div>
                </div>
              </div>
              {isCA && r.cmhc > 0 && (
                <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-900 dark:bg-amber-950/40">
                  <strong>CMHC insurance: {fmt(r.cmhc)}</strong> (added to your mortgage — required under 20% down).
                  At 20% down this disappears.
                </div>
              )}
              {isCA && (
                <div className="rounded-md border bg-muted/40 p-3 text-sm">
                  {r.transferNote} {fthb === 'yes' && r.fthbNote}
                </div>
              )}
              {!isCA && usRegion.note && (
                <div className="rounded-md border bg-muted/40 p-3 text-sm">{usRegion.note}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Year-by-year net cost (own vs. rent)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-72 overflow-y-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-muted">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Year</th>
                      <th className="px-3 py-2 text-right font-medium">Own net cost</th>
                      <th className="px-3 py-2 text-right font-medium">Rent net cost</th>
                      <th className="px-3 py-2 text-right font-medium">Home equity</th>
                      <th className="px-3 py-2 text-right font-medium">Winner</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.rows.map((row) => (
                      <tr key={row.year} className="border-t">
                        <td className="px-3 py-1.5">{row.year}</td>
                        <td className="px-3 py-1.5 text-right">{fmt(row.ownNetCost)}</td>
                        <td className="px-3 py-1.5 text-right">{fmt(row.rentNetCost)}</td>
                        <td className="px-3 py-1.5 text-right">{fmt(row.equity)}</td>
                        <td className={`px-3 py-1.5 text-right font-medium ${row.winner === 'own' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {row.winner === 'own' ? 'Buy' : 'Rent'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                After {horizon} years: owning net {finalRow ? fmt(finalRow.ownNetCost) : '—'} vs. renting net{' '}
                {finalRow ? fmt(finalRow.rentNetCost) : '—'}. Assumes {isCA ? '25' : '30'}-year term, 1%/yr maintenance,
                5% selling costs, 4% return on invested cash-flow differences. Total interest over horizon: {fmt(r.totalInterest)}.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
