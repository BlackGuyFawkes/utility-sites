import { useMemo, useState } from 'react'
import { REFRIGERANTS, tempAtPressure } from '@/data/ptcharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ThermometerSun, Snowflake } from 'lucide-react'

export default function Superheat() {
  const [refId, setRefId] = useState('r410a')
  const [suctionP, setSuctionP] = useState('118')
  const [suctionT, setSuctionT] = useState('55')
  const [liquidP, setLiquidP] = useState('322')
  const [liquidT, setLiquidT] = useState('90')

  const ref = REFRIGERANTS.find((r) => r.id === refId) ?? REFRIGERANTS[0]
  const sp = parseFloat(suctionP)
  const st = parseFloat(suctionT)
  const lp = parseFloat(liquidP)
  const lt = parseFloat(liquidT)

  const r = useMemo(() => {
    const evapSat = isNaN(sp) ? null : tempAtPressure(ref, sp)
    const condSat = isNaN(lp) ? null : tempAtPressure(ref, lp)
    const sh = evapSat !== null && !isNaN(st) ? st - evapSat : null
    const sc = condSat !== null && !isNaN(lt) ? condSat - lt : null
    return { evapSat, condSat, sh, sc }
  }, [ref, sp, st, lp, lt])

  const verdict = (v: number | null, lo: number, hi: number) => {
    if (v === null) return { text: '—', cls: 'text-muted-foreground' }
    if (v < lo) return { text: `${v.toFixed(1)}°F — LOW`, cls: 'text-red-600' }
    if (v > hi) return { text: `${v.toFixed(1)}°F — HIGH`, cls: 'text-amber-600' }
    return { text: `${v.toFixed(1)}°F — OK`, cls: 'text-emerald-600' }
  }

  const shV = verdict(r.sh, 8, 20)
  const scV = verdict(r.sc, 8, 15)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Superheat &amp; Subcooling Calculator</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Gauge pressures + line temperatures → actual superheat and subcooling, with charge diagnostics for
          fixed-orifice and TXV systems.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gauge readings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Refrigerant</Label>
            <Select value={refId} onValueChange={setRefId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {REFRIGERANTS.map((x) => (
                  <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Snowflake className="h-4 w-4 text-sky-600" /> Suction side
              </div>
              <div className="space-y-2">
                <Label>Suction pressure (psig)</Label>
                <Input type="number" value={suctionP} onChange={(e) => setSuctionP(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Suction line temp (°F)</Label>
                <Input type="number" value={suctionT} onChange={(e) => setSuctionT(e.target.value)} />
              </div>
              <div className="text-sm">
                Evaporator saturation: <strong>{r.evapSat === null ? '—' : `${r.evapSat.toFixed(1)} °F`}</strong>
              </div>
              <div className="text-lg font-bold">
                Superheat: <span className={shV.cls}>{shV.text}</span>
              </div>
            </div>
            <div className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <ThermometerSun className="h-4 w-4 text-red-500" /> Liquid side
              </div>
              <div className="space-y-2">
                <Label>Liquid pressure (psig)</Label>
                <Input type="number" value={liquidP} onChange={(e) => setLiquidP(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Liquid line temp (°F)</Label>
                <Input type="number" value={liquidT} onChange={(e) => setLiquidT(e.target.value)} />
              </div>
              <div className="text-sm">
                Condenser saturation: <strong>{r.condSat === null ? '—' : `${r.condSat.toFixed(1)} °F`}</strong>
              </div>
              <div className="text-lg font-bold">
                Subcooling: <span className={scV.cls}>{scV.text}</span>
              </div>
            </div>
          </div>

          <div className="rounded-md border bg-muted/40 p-3 text-sm">
            <strong>Reading the results:</strong> Fixed-orifice (piston) systems are charged by <em>superheat</em>{' '}
            (target from manufacturer's chart, typically 8–20°F depending on indoor wet-bulb and outdoor temp). TXV
            systems are charged by <em>subcooling</em> (typically 8–15°F; check the rating plate). High superheat + low
            subcooling → undercharge. Low superheat + high subcooling → overcharge. Both high → restriction.
          </div>
          <p className="text-xs text-muted-foreground">
            {ref.glideNote ?? 'Saturation values interpolated from published PT data.'} Target ranges vary by equipment —
            the manufacturer's charging chart on the panel always wins.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
