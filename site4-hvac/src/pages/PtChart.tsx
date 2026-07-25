import { useMemo, useState } from 'react'
import { REFRIGERANTS, pressureAtTemp, tempAtPressure } from '@/data/ptcharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Thermometer, Gauge } from 'lucide-react'

export default function PtChart() {
  const [refId, setRefId] = useState('r410a')
  const [temp, setTemp] = useState('70')
  const [press, setPress] = useState('')

  const ref = REFRIGERANTS.find((r) => r.id === refId) ?? REFRIGERANTS[0]
  const t = parseFloat(temp)
  const p = parseFloat(press)

  const pAtT = useMemo(() => (isNaN(t) ? null : pressureAtTemp(ref, t)), [ref, t])
  const tAtP = useMemo(() => (isNaN(p) || press === '' ? null : tempAtPressure(ref, p)), [ref, p, press])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Refrigerant Pressure-Temperature Chart</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Interactive PT converter for {REFRIGERANTS.length} refrigerants — temp → pressure and pressure → temp, plus
          the full chart. Works on your phone at the condenser.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Converter</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Refrigerant</Label>
            <Select value={refId} onValueChange={setRefId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {REFRIGERANTS.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {ref.glideNote && <p className="text-xs text-muted-foreground">{ref.glideNote}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
              <Label className="flex items-center gap-1.5">
                <Thermometer className="h-3.5 w-3.5" /> Temperature (°F)
              </Label>
              <Input className="mt-2" type="number" value={temp} onChange={(e) => setTemp(e.target.value)} />
              <div className="mt-2 text-lg font-bold text-sky-700 dark:text-sky-300">
                {pAtT === null ? 'Out of range' : `${pAtT.toFixed(1)} psig`}
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <Label className="flex items-center gap-1.5">
                <Gauge className="h-3.5 w-3.5" /> Pressure (psig)
              </Label>
              <Input className="mt-2" type="number" placeholder="e.g. 201" value={press} onChange={(e) => setPress(e.target.value)} />
              <div className="mt-2 text-lg font-bold text-sky-700 dark:text-sky-300">
                {tAtP === null ? (press === '' ? 'Enter pressure' : 'Out of range') : `${tAtP.toFixed(1)} °F saturation`}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{ref.name} full chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-x-8 sm:grid-cols-3 md:grid-cols-4">
            {ref.temps.map((tf, i) => (
              <div key={tf} className="flex justify-between border-b py-1.5 text-sm">
                <span className="text-muted-foreground">{tf}°F</span>
                <span className="font-medium">{ref.psig[i]} psig</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Saturation values compiled from published PT charts; between-row values are interpolated. For charging and
            warranty work, confirm against the refrigerant manufacturer's chart.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
