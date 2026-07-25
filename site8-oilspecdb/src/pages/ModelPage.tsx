import { Link, useParams } from 'react-router'
import { specsFor, qtToL, intervalNote } from '@/data/oildb'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Droplets, AlertTriangle, ArrowLeft } from 'lucide-react'

export default function ModelPage() {
  const { make = '', model = '' } = useParams()
  const specs = specsFor(make, model)

  if (specs.length === 0) {
    return (
      <div className="space-y-4">
        <p>Vehicle not found in the database.</p>
        <Link to="/" className="text-amber-700 underline">Back to search</Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> All vehicles
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">
          {make} {model} Oil Capacity &amp; Type
        </h1>
        <p className="mt-2 text-muted-foreground">
          {specs.length} engine option{specs.length === 1 ? '' : 's'} covered.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {specs.map((s, i) => (
          <Card key={i} className="border-amber-600/30">
            <CardHeader>
              <CardTitle className="text-lg">
                {s.years} · {s.engine}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg bg-amber-50 p-4 text-center dark:bg-amber-950/40">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <Droplets className="h-3.5 w-3.5" /> Capacity with filter
                </div>
                <div className="mt-1 text-3xl font-bold text-amber-700 dark:text-amber-300">
                  {s.capacityQt} qt
                </div>
                <div className="text-sm text-muted-foreground">≈ {qtToL(s.capacityQt).toFixed(1)} L</div>
              </div>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 text-muted-foreground">Viscosity</td>
                    <td className="py-2 text-right font-semibold">{s.viscosity}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 text-muted-foreground">Specification</td>
                    <td className="py-2 text-right font-semibold">{s.spec}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-muted-foreground">Change interval</td>
                    <td className="py-2 text-right text-xs">{intervalNote(s.viscosity, s.spec)}</td>
                  </tr>
                </tbody>
              </table>
              {s.note && (
                <div className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-900 dark:bg-amber-950/40">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{s.note}</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Before you buy oil</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Capacities are with filter replacement and are approximate — always finish by checking the dipstick, never just pour the full amount.</li>
            <li>Meeting the OEM spec ({specs[0].spec}) matters more than brand — any licensed oil with that spec is acceptable.</li>
            <li>Severe service (short trips, towing, extreme temperatures) means shorter intervals.</li>
            <li>This data is compiled from published owner manual / OEM service information; your owner's manual is the final authority.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
