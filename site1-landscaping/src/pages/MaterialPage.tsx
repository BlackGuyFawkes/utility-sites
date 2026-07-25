import { getMaterial } from '@/data/materials'
import MaterialCalculator from '@/components/MaterialCalculator'
import SeoContent from '@/components/SeoContent'

export default function MaterialPage({ materialId }: { materialId: string }) {
  const material = getMaterial(materialId)
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight capitalize">{material.name} Calculator</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">{material.blurb}</p>
      </div>
      <MaterialCalculator material={material} />
      <SeoContent material={material} />
    </div>
  )
}
