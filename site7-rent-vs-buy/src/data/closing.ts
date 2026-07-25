// Land transfer tax / closing cost tables — Canada provinces & US states (2025 published schedules, simplified).
export interface RegionClosing {
  code: string
  name: string
  country: 'CA' | 'US'
  transferTax: (price: number) => number
  transferNote: string
  fthbRelief: (price: number, tax: number) => number
  fthbNote: string
  flatClosing: number
  torontoLTT?: boolean
}

function brackets(price: number, b: [number, number][]): number {
  let tax = 0
  let prev = 0
  for (const [cap, rate] of b) {
    if (price <= prev) break
    tax += (Math.min(price, cap) - prev) * rate
    prev = cap
  }
  return tax
}

const ON_BRACKETS: [number, number][] = [
  [55000, 0.005], [250000, 0.01], [400000, 0.015], [2000000, 0.02], [Infinity, 0.025],
]
const BC_BRACKETS: [number, number][] = [
  [200000, 0.01], [2000000, 0.02], [3000000, 0.03], [Infinity, 0.05],
]
const MB_BRACKETS: [number, number][] = [
  [30000, 0], [90000, 0.005], [150000, 0.01], [200000, 0.015], [Infinity, 0.02],
]
const QC_BRACKETS: [number, number][] = [
  [58600, 0.005], [293200, 0.01], [Infinity, 0.015],
]

export const CA_REGIONS: RegionClosing[] = [
  {
    code: 'ON', name: 'Ontario', country: 'CA',
    transferTax: (p) => brackets(p, ON_BRACKETS),
    transferNote: 'Ontario LTT: 0.5%–2.5% marginal brackets.',
    fthbRelief: (_p, tax) => Math.min(tax, 4000),
    fthbNote: 'First-time buyers: up to $4,000 Ontario LTT rebate.',
    flatClosing: 2500,
  },
  {
    code: 'ON-TOR', name: 'Ontario — Toronto', country: 'CA',
    transferTax: (p) => brackets(p, ON_BRACKETS) * 2,
    transferNote: 'Toronto charges BOTH Ontario LTT and a matching Municipal LTT — effectively double.',
    fthbRelief: (_p, tax) => Math.min(tax, 4000 + 4475),
    fthbNote: 'First-time buyers: up to $4,000 (provincial) + $4,475 (Toronto) rebates.',
    flatClosing: 2500,
    torontoLTT: true,
  },
  {
    code: 'BC', name: 'British Columbia', country: 'CA',
    transferTax: (p) => brackets(p, BC_BRACKETS),
    transferNote: 'BC Property Transfer Tax: 1% first $200k, 2% to $2M, 3% to $3M, 5% above.',
    fthbRelief: (p, tax) => (p <= 500000 ? tax : p <= 525000 ? tax * (525000 - p) / 25000 : 0),
    fthbNote: 'FTHB exemption for homes ≤ $500k (phases out to $525k; 2024 threshold changes may raise this — verify).',
    flatClosing: 2200,
  },
  {
    code: 'AB', name: 'Alberta', country: 'CA',
    transferTax: (p) => p * 0.001 + 300,
    transferNote: 'No LTT — only land title registration fees (~0.1% + $300).',
    fthbRelief: () => 0,
    fthbNote: 'No transfer tax, so no rebate needed.',
    flatClosing: 1800,
  },
  {
    code: 'SK', name: 'Saskatchewan', country: 'CA',
    transferTax: (p) => p * 0.003,
    transferNote: 'No LTT — land titles fee ~0.3% of value.',
    fthbRelief: () => 0,
    fthbNote: 'No transfer tax rebate applicable.',
    flatClosing: 1600,
  },
  {
    code: 'MB', name: 'Manitoba', country: 'CA',
    transferTax: (p) => brackets(p, MB_BRACKETS),
    transferNote: 'Manitoba LTT: 0% under $30k up to 2% over $200k.',
    fthbRelief: () => 0,
    fthbNote: 'No provincial FTHB transfer rebate.',
    flatClosing: 1700,
  },
  {
    code: 'QC', name: 'Quebec', country: 'CA',
    transferTax: (p) => brackets(p, QC_BRACKETS),
    transferNote: 'Quebec "welcome tax" (mutation duty): 0.5%–1.5%+ (Montréal higher brackets above $2M).',
    fthbRelief: () => 0,
    fthbNote: 'Some municipalities offer FTHB welcome-tax refunds with children — check locally.',
    flatClosing: 1800,
  },
  {
    code: 'NS', name: 'Nova Scotia', country: 'CA',
    transferTax: (p) => p * 0.015,
    transferNote: 'Deed transfer tax set by municipality, commonly 1.5% (Halifax).',
    fthbRelief: () => 0,
    fthbNote: 'First-time buyer rebate of the deed transfer tax may apply — verify with municipality.',
    flatClosing: 1600,
  },
  {
    code: 'NB', name: 'New Brunswick', country: 'CA',
    transferTax: (p) => p * 0.01,
    transferNote: 'NB real property transfer tax: 1% of value.',
    fthbRelief: () => 0,
    fthbNote: 'No FTHB transfer rebate.',
    flatClosing: 1400,
  },
  {
    code: 'PE', name: 'Prince Edward Island', country: 'CA',
    transferTax: (p) => p * 0.01,
    transferNote: 'PEI real property transfer tax: 1%.',
    fthbRelief: (p, tax) => (p <= 200000 ? tax : 0),
    fthbNote: 'FTHB exemption on homes ≤ $200k.',
    flatClosing: 1300,
  },
  {
    code: 'NL', name: 'Newfoundland and Labrador', country: 'CA',
    transferTax: (p) => p * 0.004 + 100,
    transferNote: 'Registration fee ~0.4% + $100 — no formal LTT.',
    fthbRelief: () => 0,
    fthbNote: 'No transfer tax rebate applicable.',
    flatClosing: 1300,
  },
]

// CMHC mortgage default insurance (required <20% down in Canada), premium added to mortgage
export function cmhcPremium(downPct: number, principal: number): number {
  if (downPct >= 20) return 0
  if (downPct >= 15) return principal * 0.028
  if (downPct >= 10) return principal * 0.031
  return principal * 0.04
}

// US state transfer taxes (simplified — buyer-side estimate; in many states seller pays)
export interface USStateClosing {
  code: string
  name: string
  transferRate: number
  note?: string
}

export const US_STATES_CLOSING: USStateClosing[] = [
  { code: 'US-AVG', name: 'US national typical', transferRate: 0.004, note: 'Typical combined transfer/recording ≈ 0.4%.' },
  { code: 'CA', name: 'California', transferRate: 0.0011, note: '$1.10 per $1,000 county doc transfer tax; some cities add more (LA ~4.5%+).' },
  { code: 'NY', name: 'New York', transferRate: 0.004, note: '0.4% state transfer tax; NYC adds 1–1.425% under $500k/over; mansion tax 1%+ over $1M (buyer).' },
  { code: 'FL', name: 'Florida', transferRate: 0.007, note: 'Doc stamps $0.70 per $100 (customarily seller pays; Miami-Dade 0.6%).' },
  { code: 'TX', name: 'Texas', transferRate: 0, note: 'No transfer tax — title/escrow fees only.' },
  { code: 'PA', name: 'Pennsylvania', transferRate: 0.02, note: '2% total (1% state + 1% local), typically split buyer/seller.' },
  { code: 'WA', name: 'Washington', transferRate: 0.011, note: 'REET graduated 1.1%–3% (seller-side typically).' },
  { code: 'IL', name: 'Illinois', transferRate: 0.001, note: 'State+county $1.50/$1,000 combined; Chicago adds 0.75% (buyer).' },
  { code: 'GA', name: 'Georgia', transferRate: 0.001, note: '$1 per $1,000.' },
  { code: 'OH', name: 'Ohio', transferRate: 0.001, note: '$1 per $1,000 + permissive county tax.' },
  { code: 'MI', name: 'Michigan', transferRate: 0.0086, note: 'State 0.75% + county 0.11%.' },
  { code: 'NJ', name: 'New Jersey', transferRate: 0.005, note: 'Graduated ~0.5% under $1M; 1% fee over $1M (buyer).' },
  { code: 'VA', name: 'Virginia', transferRate: 0.0025, note: 'Grantor + recordation ≈ 0.25% combined typical buyer share.' },
  { code: 'NC', name: 'North Carolina', transferRate: 0.002, note: 'Excise tax $2 per $1,000.' },
  { code: 'AZ', name: 'Arizona', transferRate: 0, note: 'Flat $2 deed fee — effectively none.' },
  { code: 'CO', name: 'Colorado', transferRate: 0.0001, note: '$0.01 per $100.' },
  { code: 'TN', name: 'Tennessee', transferRate: 0.0037, note: '$0.37 per $100.' },
  { code: 'MA', name: 'Massachusetts', transferRate: 0.00456, note: '$4.56 per $1,000 (seller typically).' },
  { code: 'MD', name: 'Maryland', transferRate: 0.005, note: '≈0.5% recordation (varies by county) + 0.25% state transfer.' },
  { code: 'MN', name: 'Minnesota', transferRate: 0.0033, note: '0.33% deed tax.' },
  { code: 'NV', name: 'Nevada', transferRate: 0.0051, note: 'Clark County ~$5.10 per $1,000.' },
  { code: 'CT', name: 'Connecticut', transferRate: 0.0075, note: '0.75% base, 1.25% over $800k (seller typically).' },
  { code: 'HI', name: 'Hawaii', transferRate: 0.0025, note: 'Conveyance tax 0.1–1.25% graduated; 0.25% typical mid-range.' },
  { code: 'NH', name: 'New Hampshire', transferRate: 0.015, note: '$15 per $1,000 total, customarily split.' },
  { code: 'DE', name: 'Delaware', transferRate: 0.04, note: '4% total realty transfer tax (split 2%/2% typically) — highest in US.' },
  { code: 'DC', name: 'District of Columbia', transferRate: 0.022, note: '≈1.1% recordation + 1.1% transfer (tiered over $400k).' },
]
