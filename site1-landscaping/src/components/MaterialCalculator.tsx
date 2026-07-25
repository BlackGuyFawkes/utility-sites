import { useMemo, useState } from 'react'
import type { Material } from '@/data/materials'
import { REGIONS } from '@/data/regions'
import { calculate, fmtMoney } from '@/lib/calc'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Truck, ShoppingBag, Ruler, Weight, DollarSign } from 'lucide-react'

type AreaMode = 'area' | 'dims'

export default function MaterialCalculator({ material }: { material: Material }) {
  const [mode, setMode] = useState<AreaMode>('area')
  const [area, setArea] = useState('500')
  const [length, setLength] = useState('25')
  const [width, setWidth] = useState('20')
  const [depth, setDepth] = useState(String(material.depthDefault))
  const [region, setRegion] = useState('AVG')

  const regionObj = REGIONS.find((r) => r.code === region) ?? REGIONS[0]
  const areaSqFt = useMemo(() => {
    if (mode === 'area') return Math.max(0, parseFloat(area) || 0)
    return Math.max(0, (parseFloat(length) || 0) * (parseFloat(width) || 0))
  }, [mode, area, length, width])

  const depthIn = material.soldBy === 'sqft' ? 0 : Math.max(0, parseFloat(depth) || 0)
  const result = useMemo(
    () => calculate({ material, areaSqFt, depthIn, regionMultiplier: regionObj.multiplier }),
    [material, areaSqFt, depthIn, regionObj]
  )

  const isSod = material.soldBy === 'sqft'

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Your project</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex gap-2">
            <button
              onClick={() => setMode('area')}
              className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition ${mode === 'area' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-background hover:bg-muted'}`}
            >
              I know the area
            </button>
            <button
              onClick={() => setMode('dims')}
              className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition ${mode === 'dims' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-background hover:bg-muted'}`}
            >
              Length × width
            </button>
          </div>

          {mode === 'area' ? (
            <div className="space-y-2">
              <Label htmlFor="area">Area (square feet)</Label>
              <Input id="area" type="number" min="0" value={area} onChange={(e) => setArea(e.target.value)} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="len">Length (ft)</Label>
                <Input id="len" type="number" min="0" value={length} onChange={(e) => setLength(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wid">Width (ft)</Label>
                <Input id="wid" type="number" min="0" value={width} onChange={(e) => setWidth(e.target.value)} />
              </div>
            </div>
          )}

          {!isSod && (
            <div className="space-y-2">
              <Label htmlFor="depth">
                Depth (inches) — recommended {material.depthMin}–{material.depthMax} in
              </Label>
              <Input id="depth" type="number" min="0" step="0.5" value={depth} onChange={(e) => setDepth(e.target.value)} />
              <p className="text-xs text-muted-foreground">{material.depthNote}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label>Region (for price estimate)</Label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="AVG">National average (US)</SelectItem>
                {REGIONS.filter((r) => r.country === 'US' && r.code !== 'AVG').map((r) => (
                  <SelectItem key={r.code} value={r.code}>{r.name}</SelectItem>
                ))}
                <SelectItem value="CA-AVG">National average (Canada)</SelectItem>
                {REGIONS.filter((r) => r.country === 'CA' && r.code !== 'CA-AVG').map((r) => (
                  <SelectItem key={r.code} value={r.code}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="border-emerald-600/40">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              How much {material.plural} to order
              <Badge variant="secondary">{regionObj.name}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.isSod ? (
              <div className="grid grid-cols-2 gap-3">
                <Stat icon={<Ruler className="h-4 w-4" />} label="Sod needed (incl. 5% cutting waste)" value={`${result.sodSqFt?.toLocaleString()} sq ft`} />
                <Stat icon={<ShoppingBag className="h-4 w-4" />} label="Rolls (10 sq ft each)" value={String(result.sodRolls)} />
                <Stat icon={<Truck className="h-4 w-4" />} label="Pallets (~450 sq ft)" value={String(result.sodPallets)} />
                <Stat icon={<DollarSign className="h-4 w-4" />} label={`Estimated cost (${regionObj.country === 'CA' ? 'CAD' : 'USD'})`} value={`${fmtMoney(result.priceLow, regionObj.country)} – ${fmtMoney(result.priceHigh, regionObj.country)}`} />
              </div>
            ) : (
              <>
                <div className="rounded-lg bg-emerald-50 p-4 text-center dark:bg-emerald-950/40">
                  <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">
                    {result.orderYd3.toFixed(1)} yd³
                    {material.soldBy === 'ton' && <span className="text-lg font-medium"> ≈ {result.orderTons.toFixed(1)} tons</span>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Includes {Math.round(material.wasteFactor * 100)}% for compaction/settling (net volume {result.netYd3.toFixed(1)} yd³)
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {material.bagCuFt > 0 && (
                    <Stat icon={<ShoppingBag className="h-4 w-4" />} label={`Bags (${material.bagCuFt} cu ft)`} value={String(result.bags)} />
                  )}
                  <Stat icon={<Weight className="h-4 w-4" />} label="Total weight" value={`${result.orderTons.toFixed(2)} tons`} />
                  <Stat icon={<DollarSign className="h-4 w-4" />} label={`Est. material cost (${regionObj.country === 'CA' ? 'CAD' : 'USD'})`} value={`${fmtMoney(result.priceLow, regionObj.country)} – ${fmtMoney(result.priceHigh, regionObj.country)}`} />
                  <Stat icon={<Truck className="h-4 w-4" />} label="Best way to buy" value={result.bulkRecommended ? 'Bulk delivery' : 'Bags OK'} />
                </div>
              </>
            )}
            <div className="rounded-md border bg-muted/40 p-3 text-sm">{result.deliveryNote}</div>
            <p className="text-xs text-muted-foreground">
              Prices are planning estimates from national averages adjusted by a regional multiplier. Get 2–3 local quotes before ordering.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Good to know</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {material.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  )
}
