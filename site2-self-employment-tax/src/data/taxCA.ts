// 2025 Canadian federal + provincial tax data (CRA published figures). Estimation only.
export const CA_FED_BRACKETS_2025: [number, number][] = [
  [57375, 0.15],
  [114750, 0.205],
  [177882, 0.26],
  [253414, 0.29],
  [Infinity, 0.33],
]
export const CA_BPA_2025 = 16129
export const CPP_RATE_SE = 0.119
export const CPP_MAX_PENSIONABLE = 71300
export const CPP_BASIC_EXEMPTION = 3500
export const CPP2_RATE_SE = 0.08
export const CPP2_CEILING = 81200

export interface ProvinceTax {
  code: string
  name: string
  brackets: [number, number][]
  bpa: number
  note?: string
}

export const CA_PROVINCES: ProvinceTax[] = [
  { code: 'AB', name: 'Alberta', bpa: 21885, brackets: [[60000, 0.08], [148269, 0.1], [177922, 0.12], [237230, 0.13], [355845, 0.14], [Infinity, 0.15]] },
  { code: 'BC', name: 'British Columbia', bpa: 12580, brackets: [[47937, 0.0506], [95875, 0.077], [110076, 0.105], [133664, 0.1229], [181232, 0.147], [252752, 0.168], [Infinity, 0.205]] },
  { code: 'MB', name: 'Manitoba', bpa: 15780, brackets: [[47564, 0.108], [101200, 0.1275], [Infinity, 0.174]] },
  { code: 'NB', name: 'New Brunswick', bpa: 13044, brackets: [[49958, 0.094], [99916, 0.14], [185064, 0.16], [Infinity, 0.195]] },
  { code: 'NL', name: 'Newfoundland and Labrador', bpa: 10818, brackets: [[43198, 0.087], [86395, 0.145], [154244, 0.158], [215943, 0.178], [275870, 0.198], [551739, 0.208], [1103478, 0.213], [Infinity, 0.218]] },
  { code: 'NS', name: 'Nova Scotia', bpa: 8481, brackets: [[29590, 0.0879], [59180, 0.1495], [93000, 0.1667], [150000, 0.175], [Infinity, 0.21]] },
  { code: 'ON', name: 'Ontario', bpa: 12399, brackets: [[51446, 0.0505], [102894, 0.0915], [150000, 0.1116], [220000, 0.1216], [Infinity, 0.1316]], note: 'Excludes ON surtax (20%/36% over thresholds) — actual ON tax slightly higher above ~$90k income' },
  { code: 'PE', name: 'Prince Edward Island', bpa: 13500, brackets: [[33328, 0.0965], [64656, 0.1363], [105000, 0.1665], [140000, 0.18], [Infinity, 0.1875]] },
  { code: 'QC', name: 'Quebec', bpa: 18056, brackets: [[51780, 0.14], [103545, 0.19], [126000, 0.24], [Infinity, 0.2575]], note: 'Federal abatement (16.5%) not modeled; QPP replaces CPP at similar rates' },
  { code: 'SK', name: 'Saskatchewan', bpa: 18491, brackets: [[52057, 0.105], [148734, 0.125], [Infinity, 0.145]] },
]
