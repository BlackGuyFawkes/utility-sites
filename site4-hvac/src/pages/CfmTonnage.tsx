import { useMemo, useState } from 'react'
import { CFM_PER_TON, roomCfm, CLIMATE_BTU_PER_SQFT } from '@/lib/duct'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Wind, Snowflake, Home } from 'lucide-react'

export default function CfmTonnage() {
  const [tons, setTons] = useState('3')
  const [rule, setRule] = useState<keyof typeof CFM_PER_TON>('standard')
  const [sqft, setSqft] = useState('400')
  const [climate, setClimate] = useState('1')

  const t = Math.max(0.5, parseFloat(tons) || 0)
  const area = Math.max(0, parseFloat(sqft) || 0)
  const btuSqFt = CLIMATE_BTU_PER_SQFT[parseInt(climate)]?.value ?? 25

  const room = useMemo(() => roomCfm(area, btuSqFt), [area, btuSqFt])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">CFM ↔ Tonnage Converter</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Tonnage to airflow using the 400 CFM/ton rule (with 350/450 variants), plus a room-by-room CFM estimator
          from square footage and climate.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-sky-600/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Snowflake className="h-4 w-4" /> System airflow
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>System size (tons)</Label>
                <Input type="number" min="0.5" step="0.5" value={tons} onChange={(e) => setTons(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Airflow rule</Label>
                <Select value={rule} onValueChange={(v) => setRule(v as keyof typeof CFM_PER_TON)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">350 CFM/ton — humid climates (latent)</SelectItem>
                    <SelectItem value="standard">400 CFM/ton — standard</SelectItem>
                    <SelectItem value="high">450 CFM/ton — dry climates (sensible)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-lg bg-sky-50 p-4 text-center dark:bg-sky-950/40">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Wind className="h-3.5 w-3.5" /> Required blower airflow
              </div>
              <div className="mt-1 text-3xl font-bold text-sky-700 dark:text-sky-300">
                {(t * CFM_PER_TON[rule]).toLocaleString()} CFM
              </div>
              <div className="text-xs text-muted-foreground">
                {t} ton × {CFM_PER_TON[rule]} CFM/ton = {(t * 12000).toLocaleString()} BTU/h
              </div>
            </div>
            <div className="rounded-md border bg-muted/40 p-3 text-sm">
              Quick check on site: {t}-ton system should measure roughly {(t * 400 * 0.9).toLocaleString()}–
              {(t * 400 * 1.1).toLocaleString()} CFM at the air handler. Low airflow → frozen coil, poor dehumidification.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-4 w-4" /> Room CFM estimator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Room area (sq ft)</Label>
                <Input type="number" min="0" value={sqft} onChange={(e) => setSqft(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Climate</Label>
                <Select value={climate} onValueChange={setClimate}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CLIMATE_BTU_PER_SQFT.map((c, i) => (
                      <SelectItem key={c.zone} value={String(i)}>{c.zone}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border p-4 text-center">
                <div className="text-xs text-muted-foreground">Estimated cooling load</div>
                <div className="mt-1 text-2xl font-bold">{room.btuh.toLocaleString()} BTU/h</div>
                <div className="text-xs text-muted-foreground">{(room.btuh / 12000).toFixed(2)} tons</div>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <div className="text-xs text-muted-foreground">Supply airflow needed</div>
                <div className="mt-1 text-2xl font-bold">{Math.round(room.cfm)} CFM</div>
                <div className="text-xs text-muted-foreground">at 20°F ΔT across the coil</div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Manual J-derived rules of thumb ({btuSqFt} BTU/h per sq ft, CFM = BTU/h ÷ 1.08 ÷ 20). Rooms with
              west-facing glass, vaulted ceilings, or kitchens need 10–25% more. This is a planning estimate, not a
              replacement for a full Manual J load calculation.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
