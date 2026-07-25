import type { Material } from '@/data/materials'
import { SOD_ROLL_SQFT, SOD_PALLET_SQFT, SOD_PRICE_PER_SQFT_LOW, SOD_PRICE_PER_SQFT_HIGH } from '@/data/materials'

export interface CalcInput {
  material: Material
  areaSqFt: number
  depthIn: number
  regionMultiplier: number
}

export interface CalcResult {
  isSod: boolean
  netYd3: number
  orderYd3: number
  orderTons: number
  bags: number
  bagCuFt: number
  priceLow: number
  priceHigh: number
  bulkRecommended: boolean
  deliveryNote: string
  sodSqFt?: number
  sodRolls?: number
  sodPallets?: number
}

export function calculate({ material, areaSqFt, depthIn, regionMultiplier }: CalcInput): CalcResult {
  if (material.soldBy === 'sqft') {
    const withWaste = areaSqFt * (1 + material.wasteFactor)
    const rolls = Math.ceil(withWaste / SOD_ROLL_SQFT)
    const pallets = Math.ceil(withWaste / SOD_PALLET_SQFT)
    const priceLow = withWaste * SOD_PRICE_PER_SQFT_LOW * regionMultiplier
    const priceHigh = withWaste * SOD_PRICE_PER_SQFT_HIGH * regionMultiplier
    return {
      isSod: true,
      netYd3: 0, orderYd3: 0, orderTons: 0, bags: 0, bagCuFt: 0,
      priceLow, priceHigh,
      bulkRecommended: pallets > 0,
      deliveryNote: 'Sod is perishable — schedule delivery for the day you plan to lay it.',
      sodSqFt: Math.ceil(withWaste), sodRolls: rolls, sodPallets: pallets,
    }
  }

  const netYd3 = (areaSqFt * depthIn) / 324
  const orderYd3 = netYd3 * (1 + material.wasteFactor)
  const orderTons = (orderYd3 * material.densityLbsPerYd) / 2000
  const bags = material.bagCuFt > 0 ? Math.ceil((orderYd3 * 27) / material.bagCuFt) : 0
  const priceLow = orderYd3 * material.pricePerYdLow * regionMultiplier
  const priceHigh = orderYd3 * material.pricePerYdHigh * regionMultiplier

  const bulkRecommended = orderYd3 >= material.deliveryThresholdYd
  const deliveryNote = bulkRecommended
    ? `At ${orderYd3.toFixed(1)} yd³, bulk delivery is almost always cheaper than bags${material.bagCuFt > 0 ? ` (≈ ${bags} bags)` : ''}. Most suppliers deliver 1–10 yd³ per load with a flat delivery fee.`
    : `Under ${material.deliveryThresholdYd} yd³ — bags from a garden centre are practical at this quantity${material.bagCuFt > 0 ? ` (≈ ${bags} × ${material.bagCuFt} cu ft bags)` : ''}.`

  return {
    isSod: false, netYd3, orderYd3, orderTons, bags, bagCuFt: material.bagCuFt,
    priceLow, priceHigh, bulkRecommended, deliveryNote,
  }
}

export function fmtMoney(n: number, country: 'US' | 'CA'): string {
  return n.toLocaleString(country === 'CA' ? 'en-CA' : 'en-US', {
    style: 'currency',
    currency: country === 'CA' ? 'CAD' : 'USD',
    maximumFractionDigits: 0,
  })
}
