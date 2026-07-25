import { useMemo, useState } from 'react'
import { EV_MODELS, REGION_RATES, CHARGER_PRESETS, TOU_OFFPEAK_FACTOR } from '@/data/evdata'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Zap, Fuel, PiggyBank, Timer, MoonStar } from 'lucide-react'

export default function CalculatorPage() {
  const [evId, setEvId] = useState('model3-rwd')
  const [customEff, setCustomEff] = useState('30')
  const [region, setRegion] = useState('US')
  const [miles, setMiles] = useState('12000')
  const [mpg, setMpg] = useState('30')
  const [tou, setTou] = useState('no')
  const [charger, setCharger] = useState('mid')
  const [customCharger, setCustomCharger] = useState('1500')

  const regionObj = REGION_RATES.find((r) => r.code === region) ?? REGION_RATES[0]
  const ev = EV_MODELS.find((e) => e.id === evId) ?? EV_MODELS[0]
  const eff = ev.id === 'custom' ? parseFloat(customEff) || 30 : ev.kwhPer100Mi
  const isCA = regionObj.country === 'CA'
  const cur = isCA ? 'CAD' : 'USD'
  const unit = isCA ? 'km' : 'mi'
  const fmt = (n: number) =>
    n.toLocaleString(isCA ? 'en-CA' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: 2 })

  const annualMiles = Math.max(0, parseFloat(miles) || 0)
  const gasMpg = Math.max(5, parseFloat(mpg) || 30)
  const chargerPreset = CHARGER_PRESETS.find((c) => c.id === charger) ?? CHARGER_PRESETS[1]
  const chargerCost = chargerPreset.id === 'custom' ? parseFloat(customCharger) || 0 : chargerPreset.cost

  const r = useMemo(() => {
    const rate = regionObj.centsPerKwh / 100
    const effRate = tou === 'yes' ? rate * TOU_OFFPEAK_FACTOR : rate
    const kwhPerYear = (annualMiles / 100) * eff * 1.1
    const evAnnual = kwhPerYear * effRate
    const evAnnualStd = kwhPerYear * rate

    const gasAnnual = isCA
      ? (annualMiles * 235.2 * regionObj.gasPerGal) / gasMpg / 100
      : (annualMiles / gasMpg) * regionObj.gasPerGal

    const perUnitEv = (kwhPerYear * effRate) / Math.max(1, annualMiles)
    const perUnitGas = gasAnnual / Math.max(1, annualMiles)
    const savings = gasAnnual - evAnnual
    const paybackMonths = savings > 0 ? (chargerCost / savings) * 12 : Infinity

    return { evAnnual, evAnnualStd, gasAnnual, perUnitEv, perUnitGas, savings, paybackMonths, kwhPerYear, effRate: effRate * 100 }
  }, [regionObj, eff, annualMiles, gasMpg, tou, chargerCost, isCA])

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">EV Charging Cost &amp; Home Charger Payback Calculator</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Per-{unit} charging cost vs. gas, annual savings, and how many months until a Level 2 home charger pays for
          itself — using your state or province's electricity rate.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Your setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Electric vehicle</Label>
              <Select value={evId} onValueChange={setEvId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {EV_MODELS.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {ev.id === 'custom' && (
                <div className="pt-1">
                  <Label>Efficiency (kWh/100 {unit})</Label>
                  <Input type="number" min="10" max="80" value={customEff} onChange={(e) => setCustomEff(e.target.value)} />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>State / province</Label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {REGION_RATES.map((x) => (
                    <SelectItem key={x.code} value={x.code}>
                      {x.name} ({x.centsPerKwh}¢/kWh{x.country === 'CA' ? ' CAD' : ''})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Residential rate: {regionObj.centsPerKwh}¢/kWh · Gas: {isCA ? `$${regionObj.gasPerGal}/L` : `$${regionObj.gasPerGal}/gal`}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Annual driving ({unit})</Label>
                <Input type="number" min="0" value={miles} onChange={(e) => setMiles(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Gas car comparison (MPG)</Label>
                <Input type="number" min="5" value={mpg} onChange={(e) => setMpg(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Time-of-use plan?</Label>
              <Select value={tou} onValueChange={setTou}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="no">No — flat rate</SelectItem>
                  <SelectItem value="yes">Yes — I charge off-peak (~50% of standard)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Home charger (hardware + install)</Label>
              <Select value={charger} onValueChange={setCharger}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CHARGER_PRESETS.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {chargerPreset.id === 'custom' && (
                <div className="pt-1">
                  <Label>Total quote ({cur})</Label>
                  <Input type="number" min="0" value={customCharger} onChange={(e) => setCustomCharger(e.target.value)} />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-600/40">
          <CardHeader>
            <CardTitle>Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Zap className="h-3.5 w-3.5" /> EV cost per {unit}
                </div>
                <div className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">
                  {(r.perUnitEv * 100).toFixed(1)}¢
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Fuel className="h-3.5 w-3.5" /> Gas cost per {unit}
                </div>
                <div className="mt-1 text-xl font-bold">{(r.perUnitGas * 100).toFixed(1)}¢</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Zap className="h-3.5 w-3.5" /> EV annual cost
                </div>
                <div className="mt-1 text-xl font-bold">{fmt(r.evAnnual)}</div>
                <div className="text-xs text-muted-foreground">{Math.round(r.kwhPerYear).toLocaleString()} kWh/yr @ {r.effRate.toFixed(1)}¢</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Fuel className="h-3.5 w-3.5" /> Gas annual cost
                </div>
                <div className="mt-1 text-xl font-bold">{fmt(r.gasAnnual)}</div>
                <div className="text-xs text-muted-foreground">{gasMpg} MPG equivalent</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-emerald-50 p-4 text-center dark:bg-emerald-950/40">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <PiggyBank className="h-3.5 w-3.5" /> Annual savings
                </div>
                <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {r.savings > 0 ? fmt(r.savings) : 'None'}
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-4 text-center dark:bg-emerald-950/40">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <Timer className="h-3.5 w-3.5" /> Charger payback
                </div>
                <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {r.paybackMonths === Infinity ? '—' : r.paybackMonths < 12 ? `${Math.round(r.paybackMonths)} mo` : `${(r.paybackMonths / 12).toFixed(1)} yrs`}
                </div>
                <div className="text-xs text-muted-foreground">on {fmt(chargerCost)} installed cost</div>
              </div>
            </div>

            {tou === 'no' && r.savings > 0 && (
              <div className="rounded-md border bg-muted/40 p-3 text-sm">
                <MoonStar className="mr-1 inline h-4 w-4" />
                Switching to a time-of-use plan and charging overnight could cut your EV cost to about{' '}
                <strong>{fmt(r.evAnnualStd * TOU_OFFPEAK_FACTOR)}/yr</strong> — check whether your utility offers an EV
                rate.
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Includes 10% charging losses. Electricity rates are EIA/provincial residential averages — your actual
              utility rate (and any EV-specific plan) may differ. Public DC fast charging typically costs 2–3× home
              rates.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
