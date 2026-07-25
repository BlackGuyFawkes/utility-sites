import { useMemo, useState } from 'react'
import { MACHINE_MATERIALS, DRILL_SFM_FACTOR } from '@/data/materials'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Gauge, RotateCw, MoveRight, Drill } from 'lucide-react'

type Tool = 'hss' | 'carbide'
type Op = 'mill' | 'drill' | 'turn'

export default function SpeedsFeeds() {
  const [matId, setMatId] = useState('aluminum')
  const [tool, setTool] = useState<Tool>('carbide')
  const [op, setOp] = useState<Op>('mill')
  const [dia, setDia] = useState('0.5')
  const [flutes, setFlutes] = useState('4')

  const mat = MACHINE_MATERIALS.find((m) => m.id === matId) ?? MACHINE_MATERIALS[0]
  const d = Math.max(0.001, parseFloat(dia) || 0)
  const z = Math.max(1, parseInt(flutes) || 1)

  const r = useMemo(() => {
    const [sfmLo, sfmHi] = tool === 'hss' ? mat.sfmHss : mat.sfmCarbide
    const factor = op === 'drill' ? DRILL_SFM_FACTOR : 1
    const sfmMid = ((sfmLo + sfmHi) / 2) * factor
    const rpm = (sfmMid * 3.82) / d
    const chip = mat.chipLoad * (d / 0.5)
    const feed = op === 'mill' ? rpm * chip * z : rpm * chip
    return { sfmLo: sfmLo * factor, sfmHi: sfmHi * factor, sfmMid, rpm, chip, feed }
  }, [mat, tool, op, d, z])

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Speeds &amp; Feeds Calculator</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          RPM from surface speed (SFM) and tool diameter, plus feed rate from material chipload — for milling,
          drilling, and turning in {MACHINE_MATERIALS.length} materials.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Workpiece material</Label>
              <Select value={matId} onValueChange={setMatId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {MACHINE_MATERIALS.map((m) => (
                    <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {mat.note && <p className="text-xs text-muted-foreground">{mat.note}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Tool material</Label>
                <Select value={tool} onValueChange={(v) => setTool(v as Tool)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hss">HSS</SelectItem>
                    <SelectItem value="carbide">Carbide</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Operation</Label>
                <Select value={op} onValueChange={(v) => setOp(v as Op)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mill">Milling</SelectItem>
                    <SelectItem value="drill">Drilling</SelectItem>
                    <SelectItem value="turn">Turning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{op === 'turn' ? 'Workpiece diameter (in)' : 'Tool diameter (in)'}</Label>
                <Input type="number" min="0.01" step="0.01" value={dia} onChange={(e) => setDia(e.target.value)} />
              </div>
              {op === 'mill' && (
                <div className="space-y-2">
                  <Label>Flutes</Label>
                  <Input type="number" min="1" max="12" value={flutes} onChange={(e) => setFlutes(e.target.value)} />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-600/40">
          <CardHeader>
            <CardTitle>Recommended parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-amber-50 p-4 text-center dark:bg-amber-950/40">
              <div className="text-3xl font-bold text-amber-700 dark:text-amber-300">
                {Math.round(r.rpm).toLocaleString()} RPM
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {Math.round(r.sfmMid)} SFM (range {Math.round(r.sfmLo)}–{Math.round(r.sfmHi)})
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Gauge className="h-3.5 w-3.5" /> Surface speed
                </div>
                <div className="mt-1 font-semibold">{Math.round(r.sfmLo)}–{Math.round(r.sfmHi)} SFM</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <RotateCw className="h-3.5 w-3.5" /> RPM range
                </div>
                <div className="mt-1 font-semibold">
                  {Math.round((r.sfmLo * 3.82) / d).toLocaleString()}–{Math.round((r.sfmHi * 3.82) / d).toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MoveRight className="h-3.5 w-3.5" /> Feed rate
                </div>
                <div className="mt-1 font-semibold">
                  {r.feed.toFixed(1)} IPM
                  {op !== 'mill' && ' (≈ ' + (r.chip * 1000).toFixed(1) + ' thou/rev)'}
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Drill className="h-3.5 w-3.5" /> Chipload
                </div>
                <div className="mt-1 font-semibold">{(r.chip * 1000).toFixed(1)} thou{op === 'mill' ? '/tooth' : '/rev'}</div>
              </div>
            </div>
            <div className="rounded-md border bg-muted/40 p-3 text-sm">
              Start at the low end for interrupted cuts, poor rigidity, or deep slots. Climb-mill where possible. These
              are starting points — listen to the cut and adjust.
            </div>
            <p className="text-xs text-muted-foreground">
              RPM = (SFM × 3.82) ÷ diameter. Feed = RPM × chipload × flutes. Drilling SFM is derated {Math.round(DRILL_SFM_FACTOR * 100)}%
              from milling values. Reference data: Machinery's Handbook published tables.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
