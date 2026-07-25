// Saturation pressure-temperature data (psig) at 10°F intervals.
// Compiled from published refrigerant PT charts; values interpolated between points.
// Verify critical readings against the refrigerant manufacturer's chart.
export interface Refrigerant {
  id: string
  name: string
  temps: number[]
  psig: number[]
  glideNote?: string
}

const T = [-40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]

export const REFRIGERANTS: Refrigerant[] = [
  { id: 'r410a', name: 'R-410A', temps: T, psig: [-0.9, 11.6, 19.4, 33.0, 49.1, 68.2, 90.5, 103.1, 118.7, 142.6, 170.1, 201.2, 236.6, 276.6, 321.9, 372.8, 429.7, 492.9, 562.9, 640.2] },
  { id: 'r22', name: 'R-22', temps: T, psig: [-10.2, -4.5, 2.6, 11.5, 24.0, 32.8, 43.1, 54.9, 68.5, 84.0, 101.6, 121.4, 143.6, 168.4, 196.3, 227.5, 262.0, 300.3, 342.7, 389.6] },
  { id: 'r134a', name: 'R-134a', temps: T, psig: [-14.7, -9.3, -3.6, 1.9, 6.5, 12.0, 18.4, 26.1, 35.0, 45.4, 57.4, 71.1, 86.7, 104.3, 124.2, 146.8, 172.1, 200.6, 232.5, 268.2] },
  { id: 'r32', name: 'R-32', temps: T, psig: [-0.5, 12.3, 20.3, 34.1, 50.6, 70.3, 93.1, 106.3, 122.7, 147.5, 176.1, 208.4, 245.2, 286.9, 334.0, 387.2, 446.9, 513.6, 587.9, 670.4] },
  { id: 'r454b', name: 'R-454B', temps: T, psig: [-2.1, 10.2, 17.8, 31.0, 46.9, 65.5, 87.2, 99.6, 115.0, 138.4, 165.2, 195.6, 230.2, 269.3, 313.6, 363.7, 419.8, 482.5, 552.4, 630.2], glideNote: 'Near-azeotropic blend — negligible glide; use bubble point for subcooling, dew point for superheat.' },
  { id: 'r407c', name: 'R-407C', temps: T, psig: [-6.1, 5.9, 13.4, 26.2, 41.6, 59.6, 80.6, 92.4, 107.1, 129.4, 155.2, 184.7, 218.2, 256.1, 298.9, 346.9, 400.6, 460.5, 527.2, 601.2], glideNote: 'Zeotropic blend with ~10°F glide — values are dew-point (midpoint approx); always charge liquid.' },
]

export function pressureAtTemp(ref: Refrigerant, tempF: number): number | null {
  const { temps, psig } = ref
  if (tempF < temps[0] || tempF > temps[temps.length - 1]) return null
  for (let i = 0; i < temps.length - 1; i++) {
    if (tempF <= temps[i + 1]) {
      const frac = (tempF - temps[i]) / (temps[i + 1] - temps[i])
      return psig[i] + frac * (psig[i + 1] - psig[i])
    }
  }
  return psig[psig.length - 1]
}

export function tempAtPressure(ref: Refrigerant, p: number): number | null {
  const { temps, psig } = ref
  if (p < psig[0] || p > psig[psig.length - 1]) return null
  for (let i = 0; i < psig.length - 1; i++) {
    const lo = psig[i]
    const hi = psig[i + 1]
    if (p >= lo && p <= hi) {
      const frac = (p - lo) / (hi - lo)
      return temps[i] + frac * (temps[i + 1] - temps[i])
    }
  }
  return temps[temps.length - 1]
}
