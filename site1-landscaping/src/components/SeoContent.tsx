import type { Material } from "@/data/materials"

interface SeoContentProps {
  material: Material
}

export default function SeoContent({ material }: SeoContentProps) {
  return (
    <section className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">
          How much {material.name.toLowerCase()} do I need?
        </h2>

        <p className="mt-2 text-muted-foreground">
          Enter the length, width, and desired depth of your project into the
          calculator above. The result includes a {Math.round(material.wasteFactor * 100)}%
          allowance for settling, compaction, cutting, or material loss.
        </p>
      </div>

      {material.depthNote && (
        <div>
          <h3 className="text-lg font-semibold">Recommended depth</h3>
          <p className="mt-2 text-muted-foreground">{material.depthNote}</p>
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold">
          Tips for ordering {material.name.toLowerCase()}
        </h3>

        <ul className="mt-2 list-disc space-y-2 pl-5 text-muted-foreground">
          {material.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Bulk delivery or bags?</h3>

        <p className="mt-2 text-muted-foreground">
          {material.soldBy === "sqft"
            ? "Compare the calculator result with the coverage provided per roll or pallet before placing your order."
            : `Bulk delivery is generally worth considering once your project requires about ${material.deliveryThresholdYd} cubic yards or more. Smaller projects may be easier to complete with bags.`}
        </p>
      </div>
    </section>
  )
}
