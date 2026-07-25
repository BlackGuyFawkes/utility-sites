// Equal-friction duct sizing (ductulator math).
// FR = 0.109136 * q^1.9 / d^5.02  (q=CFM, d=round dia inches, FR=in.w.g./100 ft)
export function roundDuctDia(cfm: number, frictionRate = 0.1): number {
  return Math.pow((0.109136 * Math.pow(cfm, 1.9)) / frictionRate, 1 / 5.02)
}

export function rectEquivalent(a: number, b: number): number {
  return (1.3 * Math.pow(a * b, 0.625)) / Math.pow(a + b, 0.25)
}

export function rectForRound(diaIn: number, sideA: number): number | null {
  for (let b = 3; b <= 60; b += 0.25) {
    if (rectEquivalent(sideA, b) >= diaIn) return b
  }
  return null
}

export const STANDARD_ROUND = [4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24]

export function sizeUpRound(diaIn: number): number {
  return STANDARD_ROUND.find((s) => s >= diaIn) ?? Math.ceil(diaIn)
}

export function ductCfm(diaIn: number, frictionRate = 0.1): number {
  return Math.pow((frictionRate * Math.pow(diaIn, 5.02)) / 0.109136, 1 / 1.9)
}

export const CFM_PER_TON = { standard: 400, low: 350, high: 450 } as const

export function roomCfm(sqFt: number, btuPerSqFt: number, deltaT = 20): { btuh: number; cfm: number } {
  const btuh = sqFt * btuPerSqFt
  return { btuh, cfm: btuh / (1.08 * deltaT) }
}

export const CLIMATE_BTU_PER_SQFT = [
  { zone: 'Cool (zones 5–7: MN, ME, ON, QC)', value: 20 },
  { zone: 'Mixed (zone 4: OH, VA, ON south)', value: 25 },
  { zone: 'Hot-humid (zones 1–2: FL, TX, LA)', value: 30 },
  { zone: 'Hot-dry (AZ, NV interior)', value: 30 },
]
