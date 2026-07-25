export interface Material {
  id: string
  name: string
  plural: string
  densityLbsPerYd: number
  wasteFactor: number
  soldBy: 'yard' | 'ton' | 'sqft'
  bagCuFt: number
  bagLabel?: string
  pricePerYdLow: number
  pricePerYdHigh: number
  pricePerBag: number
  depthMin: number
  depthMax: number
  depthDefault: number
  depthNote: string
  deliveryThresholdYd: number
  blurb: string
  tips: string[]
}

export const MATERIALS: Material[] = [
  {
    id: 'mulch', name: 'Mulch', plural: 'mulch',
    densityLbsPerYd: 600, wasteFactor: 0.10, soldBy: 'yard', bagCuFt: 2,
    pricePerYdLow: 25, pricePerYdHigh: 55, pricePerBag: 4.5,
    depthMin: 2, depthMax: 4, depthDefault: 3,
    depthNote: '2–3 in for top-dressing existing beds, 3–4 in for new beds. Never exceed 4 in against plant stems.',
    deliveryThresholdYd: 3,
    blurb: 'Bark and wood mulch is sold by the cubic yard in bulk or in 2 cu ft bags. Bulk is cheaper once you need more than ~3 yards (about 40 bags).',
    tips: ['One cubic yard covers ~108 sq ft at 3 in deep.', 'Dyed mulch settles about 10% in the first season — the calculator adds this automatically.', 'Bulk delivery usually beats bags above 3 yards.'],
  },
  {
    id: 'gravel', name: 'Gravel', plural: 'gravel',
    densityLbsPerYd: 2800, wasteFactor: 0.12, soldBy: 'ton', bagCuFt: 0.5,
    pricePerYdLow: 40, pricePerYdHigh: 75, pricePerBag: 6,
    depthMin: 2, depthMax: 4, depthDefault: 3,
    depthNote: '2–3 in for pathways, 4 in for driveways (over a compacted base).',
    deliveryThresholdYd: 2,
    blurb: 'Crushed gravel and pea gravel are heavy — about 1.4 tons per cubic yard — and are priced by the ton at most suppliers. Bags are only economical for small jobs.',
    tips: ['One cubic yard of gravel weighs roughly 1.4 tons (2,800 lbs).', 'Compaction shrinks gravel 10–15% — this is included in the result.', 'Order by the ton: multiply yards by 1.4.'],
  },
  {
    id: 'topsoil', name: 'Topsoil', plural: 'topsoil',
    densityLbsPerYd: 2100, wasteFactor: 0.15, soldBy: 'yard', bagCuFt: 0.75,
    pricePerYdLow: 20, pricePerYdHigh: 45, pricePerBag: 3.5,
    depthMin: 2, depthMax: 8, depthDefault: 6,
    depthNote: '4–6 in for new lawns, 1–2 in for top-dressing, 6–8 in for raised beds.',
    deliveryThresholdYd: 3,
    blurb: 'Screened topsoil weighs about a ton per cubic yard when dry — much more when wet. It settles significantly, so order extra.',
    tips: ['Topsoil settles up to 15% after watering — added automatically.', 'Wet soil can weigh 2,700+ lbs per yard; order by volume, not weight.', 'For lawns, blend compost into the top 2–3 inches.'],
  },
  {
    id: 'sand', name: 'Sand', plural: 'sand',
    densityLbsPerYd: 2700, wasteFactor: 0.10, soldBy: 'ton', bagCuFt: 0.5,
    pricePerYdLow: 25, pricePerYdHigh: 50, pricePerBag: 5,
    depthMin: 1, depthMax: 4, depthDefault: 2,
    depthNote: '1 in for paver bedding, 2 in for leveling, up to 4 in for play areas.',
    deliveryThresholdYd: 2,
    blurb: 'Paver and masonry sand runs about 1.35 tons per cubic yard. For paver bases, a 1-inch screeded bed is standard.',
    tips: ['One yard of sand ≈ 1.35 tons.', 'For pavers, never exceed a 1-in bedding layer — it won’t compact evenly.', 'Polymeric sand for joints is a different product, sold by the bag.'],
  },
  {
    id: 'compost', name: 'Compost', plural: 'compost',
    densityLbsPerYd: 1100, wasteFactor: 0.20, soldBy: 'yard', bagCuFt: 1,
    pricePerYdLow: 25, pricePerYdHigh: 60, pricePerBag: 5,
    depthMin: 1, depthMax: 4, depthDefault: 2,
    depthNote: '1–2 in as a soil amendment tilled in, 2–3 in for top-dressing beds, up to 4 in for new garden beds.',
    deliveryThresholdYd: 3,
    blurb: 'Finished compost is light (~1,100 lbs/yd³) but breaks down fast — expect 20% volume loss in the first season.',
    tips: ['Compost shrinks ~20% as it continues to decompose — included in the result.', 'Till amendments into the top 6–8 in rather than layering on top.', 'Mushroom compost is richer but can be salty for seedlings.'],
  },
  {
    id: 'river-rock', name: 'River Rock', plural: 'river rock',
    densityLbsPerYd: 2600, wasteFactor: 0.05, soldBy: 'ton', bagCuFt: 0.5,
    pricePerYdLow: 60, pricePerYdHigh: 140, pricePerBag: 8,
    depthMin: 2, depthMax: 4, depthDefault: 3,
    depthNote: '2–3 in for decorative ground cover; use landscape fabric underneath to keep rock out of the soil.',
    deliveryThresholdYd: 2,
    blurb: 'Decorative river rock (1–3 in stone) is the premium ground-cover option — roughly 1.3 tons per yard and noticeably pricier than crushed gravel.',
    tips: ['One yard of river rock ≈ 1.3 tons.', 'Always install landscape fabric first — rock sinks into bare soil.', 'Rock doesn’t decompose: no yearly top-up like mulch.'],
  },
  {
    id: 'sod', name: 'Sod', plural: 'sod',
    densityLbsPerYd: 0, wasteFactor: 0.05, soldBy: 'sqft', bagCuFt: 0,
    pricePerYdLow: 0, pricePerYdHigh: 0, pricePerBag: 0,
    depthMin: 0, depthMax: 0, depthDefault: 0, depthNote: '',
    deliveryThresholdYd: 0,
    blurb: 'Sod is sold by the square foot — typically in 10 sq ft rolls or 450–500 sq ft pallets. Order 5% extra for cutting and shaping.',
    tips: ['A standard pallet covers ~450–500 sq ft (ask your supplier).', 'Rolls are usually 2 ft × 5 ft = 10 sq ft each.', 'Lay sod within 24 hours of delivery, and water immediately.'],
  },
]

export const SOD_ROLL_SQFT = 10
export const SOD_PALLET_SQFT = 450
export const SOD_PRICE_PER_SQFT_LOW = 0.35
export const SOD_PRICE_PER_SQFT_HIGH = 0.85

export function getMaterial(id: string): Material {
  const m = MATERIALS.find((x) => x.id === id)
  if (!m) throw new Error(`Unknown material ${id}`)
  return m
}
