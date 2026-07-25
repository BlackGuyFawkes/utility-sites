import { Link } from 'react-router'
import { MATERIALS } from '@/data/materials'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight } from 'lucide-react'

const DESCRIPTIONS: Record<string, string> = {
  mulch: 'Bark & wood mulch in yards or bags — with settling allowance built in.',
  gravel: 'Pea gravel & crushed stone in tons, with compaction factor included.',
  topsoil: 'Screened topsoil by the yard — accounts for 15% settling after watering.',
  sand: 'Paver & masonry sand in tons or bags for bases, leveling, and play areas.',
  compost: 'Compost & soil amendments with 20% decomposition shrinkage included.',
  'river-rock': 'Decorative river rock by the ton — the premium ground cover.',
  sod: 'Sod by the square foot, roll, or pallet with cutting waste built in.',
}

export default function Home() {
  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Landscaping Material Estimator</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Order the right amount the first time. These calculators convert area and depth into yards, tons, and bags
          using real material densities and compaction factors — then estimate cost for your state or province.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MATERIALS.map((m) => (
          <Link key={m.id} to={`/${m.id}`}>
            <Card className="h-full transition hover:border-emerald-600/50 hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-lg">
                  {m.name} Calculator
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{DESCRIPTIONS[m.id]}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <section className="max-w-3xl space-y-3 text-sm text-muted-foreground">
        <h2 className="text-xl font-semibold text-foreground">Why generic volume calculators get it wrong</h2>
        <p>
          Most online calculators stop at "area × depth = volume." That's the <em>net</em> volume. Gravel compacts
          10–15%, topsoil settles up to 15%, and mulch shrinks about 10% in its first season — so a generic result
          leaves you short. Each calculator here applies the correct material-specific factor, converts to the unit
          suppliers actually sell by (yards, tons, bags, or square feet), and tells you whether bulk delivery beats
          bags at your quantity.
        </p>
      </section>
    </div>
  )
}
