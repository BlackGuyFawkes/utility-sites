// Economic nexus thresholds by state (2025, post-Wayfair).
// Most states have removed the 200-transaction test; $ thresholds are annual gross sales into the state.
// Verify current thresholds with each state DOR — these change.
export interface StateNexus {
  code: string
  name: string
  threshold: number
  transThreshold: number | null
  stateRate: number
  avgLocalRate: number
  maxLocalRate: number
  marketplaceNote?: string
}

export const NEXUS_STATES: StateNexus[] = [
  { code: 'AL', name: 'Alabama', threshold: 250000, transThreshold: null, stateRate: 0.04, avgLocalRate: 0.0513, maxLocalRate: 0.115 },
  { code: 'AZ', name: 'Arizona', threshold: 100000, transThreshold: null, stateRate: 0.056, avgLocalRate: 0.0277, maxLocalRate: 0.112 },
  { code: 'AR', name: 'Arkansas', threshold: 100000, transThreshold: 200, stateRate: 0.065, avgLocalRate: 0.0295, maxLocalRate: 0.115 },
  { code: 'CA', name: 'California', threshold: 500000, transThreshold: null, stateRate: 0.0725, avgLocalRate: 0.0157, maxLocalRate: 0.1075 },
  { code: 'CO', name: 'Colorado', threshold: 100000, transThreshold: null, stateRate: 0.029, avgLocalRate: 0.0485, maxLocalRate: 0.112 },
  { code: 'CT', name: 'Connecticut', threshold: 100000, transThreshold: 200, stateRate: 0.0635, avgLocalRate: 0, maxLocalRate: 0.0635 },
  { code: 'DC', name: 'District of Columbia', threshold: 100000, transThreshold: null, stateRate: 0.06, avgLocalRate: 0, maxLocalRate: 0.06 },
  { code: 'FL', name: 'Florida', threshold: 100000, transThreshold: null, stateRate: 0.06, avgLocalRate: 0.0102, maxLocalRate: 0.075 },
  { code: 'GA', name: 'Georgia', threshold: 100000, transThreshold: 200, stateRate: 0.04, avgLocalRate: 0.0357, maxLocalRate: 0.09 },
  { code: 'HI', name: 'Hawaii', threshold: 100000, transThreshold: 200, stateRate: 0.04, avgLocalRate: 0.0044, maxLocalRate: 0.045 },
  { code: 'ID', name: 'Idaho', threshold: 100000, transThreshold: null, stateRate: 0.06, avgLocalRate: 0.0003, maxLocalRate: 0.09 },
  { code: 'IL', name: 'Illinois', threshold: 100000, transThreshold: 200, stateRate: 0.0625, avgLocalRate: 0.0255, maxLocalRate: 0.1125 },
  { code: 'IN', name: 'Indiana', threshold: 100000, transThreshold: null, stateRate: 0.07, avgLocalRate: 0, maxLocalRate: 0.07 },
  { code: 'IA', name: 'Iowa', threshold: 100000, transThreshold: null, stateRate: 0.06, avgLocalRate: 0.0097, maxLocalRate: 0.07 },
  { code: 'KS', name: 'Kansas', threshold: 100000, transThreshold: null, stateRate: 0.065, avgLocalRate: 0.0228, maxLocalRate: 0.106 },
  { code: 'KY', name: 'Kentucky', threshold: 100000, transThreshold: 200, stateRate: 0.06, avgLocalRate: 0, maxLocalRate: 0.06 },
  { code: 'LA', name: 'Louisiana', threshold: 100000, transThreshold: 200, stateRate: 0.05, avgLocalRate: 0.0503, maxLocalRate: 0.12 },
  { code: 'ME', name: 'Maine', threshold: 100000, transThreshold: null, stateRate: 0.055, avgLocalRate: 0, maxLocalRate: 0.055 },
  { code: 'MD', name: 'Maryland', threshold: 100000, transThreshold: 200, stateRate: 0.06, avgLocalRate: 0, maxLocalRate: 0.06 },
  { code: 'MA', name: 'Massachusetts', threshold: 100000, transThreshold: null, stateRate: 0.0625, avgLocalRate: 0, maxLocalRate: 0.0625 },
  { code: 'MI', name: 'Michigan', threshold: 100000, transThreshold: 200, stateRate: 0.06, avgLocalRate: 0, maxLocalRate: 0.06 },
  { code: 'MN', name: 'Minnesota', threshold: 100000, transThreshold: 200, stateRate: 0.06875, avgLocalRate: 0.0094, maxLocalRate: 0.091 },
  { code: 'MS', name: 'Mississippi', threshold: 250000, transThreshold: null, stateRate: 0.07, avgLocalRate: 0.0005, maxLocalRate: 0.08 },
  { code: 'MO', name: 'Missouri', threshold: 100000, transThreshold: null, stateRate: 0.04225, avgLocalRate: 0.0404, maxLocalRate: 0.108 },
  { code: 'NE', name: 'Nebraska', threshold: 100000, transThreshold: 200, stateRate: 0.055, avgLocalRate: 0.0156, maxLocalRate: 0.075 },
  { code: 'NV', name: 'Nevada', threshold: 100000, transThreshold: 200, stateRate: 0.0685, avgLocalRate: 0.0144, maxLocalRate: 0.0827 },
  { code: 'NJ', name: 'New Jersey', threshold: 100000, transThreshold: 200, stateRate: 0.06625, avgLocalRate: 0, maxLocalRate: 0.06625 },
  { code: 'NM', name: 'New Mexico', threshold: 100000, transThreshold: null, stateRate: 0.05, avgLocalRate: 0.0273, maxLocalRate: 0.0938 },
  { code: 'NY', name: 'New York', threshold: 500000, transThreshold: 100, stateRate: 0.04, avgLocalRate: 0.0453, maxLocalRate: 0.08875 },
  { code: 'NC', name: 'North Carolina', threshold: 100000, transThreshold: null, stateRate: 0.0475, avgLocalRate: 0.0225, maxLocalRate: 0.075 },
  { code: 'ND', name: 'North Dakota', threshold: 100000, transThreshold: null, stateRate: 0.05, avgLocalRate: 0.0204, maxLocalRate: 0.085 },
  { code: 'OH', name: 'Ohio', threshold: 100000, transThreshold: 200, stateRate: 0.0575, avgLocalRate: 0.0149, maxLocalRate: 0.08 },
  { code: 'OK', name: 'Oklahoma', threshold: 100000, transThreshold: null, stateRate: 0.045, avgLocalRate: 0.0449, maxLocalRate: 0.115 },
  { code: 'PA', name: 'Pennsylvania', threshold: 100000, transThreshold: null, stateRate: 0.06, avgLocalRate: 0.0034, maxLocalRate: 0.08 },
  { code: 'RI', name: 'Rhode Island', threshold: 100000, transThreshold: 200, stateRate: 0.07, avgLocalRate: 0, maxLocalRate: 0.07 },
  { code: 'SC', name: 'South Carolina', threshold: 100000, transThreshold: null, stateRate: 0.06, avgLocalRate: 0.0151, maxLocalRate: 0.09 },
  { code: 'SD', name: 'South Dakota', threshold: 100000, transThreshold: null, stateRate: 0.042, avgLocalRate: 0.0196, maxLocalRate: 0.084 },
  { code: 'TN', name: 'Tennessee', threshold: 100000, transThreshold: null, stateRate: 0.07, avgLocalRate: 0.0255, maxLocalRate: 0.0975 },
  { code: 'TX', name: 'Texas', threshold: 500000, transThreshold: null, stateRate: 0.0625, avgLocalRate: 0.0197, maxLocalRate: 0.0825 },
  { code: 'UT', name: 'Utah', threshold: 100000, transThreshold: 200, stateRate: 0.061, avgLocalRate: 0.0134, maxLocalRate: 0.0935 },
  { code: 'VT', name: 'Vermont', threshold: 100000, transThreshold: 200, stateRate: 0.06, avgLocalRate: 0.0024, maxLocalRate: 0.07 },
  { code: 'VA', name: 'Virginia', threshold: 100000, transThreshold: 200, stateRate: 0.053, avgLocalRate: 0.0044, maxLocalRate: 0.07 },
  { code: 'WA', name: 'Washington', threshold: 100000, transThreshold: null, stateRate: 0.065, avgLocalRate: 0.0289, maxLocalRate: 0.104 },
  { code: 'WV', name: 'West Virginia', threshold: 100000, transThreshold: 200, stateRate: 0.06, avgLocalRate: 0.0056, maxLocalRate: 0.07 },
  { code: 'WI', name: 'Wisconsin', threshold: 100000, transThreshold: null, stateRate: 0.05, avgLocalRate: 0.0062, maxLocalRate: 0.061 },
  { code: 'WY', name: 'Wyoming', threshold: 100000, transThreshold: null, stateRate: 0.04, avgLocalRate: 0.0145, maxLocalRate: 0.06 },
]

export const NO_SALES_TAX_STATES = ['Alaska', 'Delaware', 'Montana', 'New Hampshire', 'Oregon']

export type NexusStatus = 'nexus' | 'approaching' | 'safe'

export function nexusStatus(salesInto: number, s: StateNexus): NexusStatus {
  if (salesInto >= s.threshold) return 'nexus'
  if (salesInto >= s.threshold * 0.75) return 'approaching'
  return 'safe'
}
