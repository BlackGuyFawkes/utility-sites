export interface RentBuyInput {
  country: 'CA' | 'US'
  price: number
  downPct: number
  ratePct: number
  termYears: number
  monthlyRent: number
  rentGrowthPct: number
  appreciationPct: number
  maintenancePct: number
  propertyTaxPct: number
  transferTax: number
  flatClosing: number
  cmhcPremium: number
  pmiAnnualPct: number
  sellingCostPct: number
  investReturnPct: number
  horizonYears: number
}

export interface YearRow {
  year: number
  ownNetCost: number
  rentNetCost: number
  homeValue: number
  loanBalance: number
  equity: number
  winner: 'own' | 'rent'
}

export interface RentBuyResult {
  monthlyMortgage: number
  monthlyOwnCost: number
  breakEvenYear: number | null
  rows: YearRow[]
  totalInterest: number
  loanAmount: number
  downPayment: number
  upfrontCost: number
}

export function monthlyPayment(principal: number, annualRatePct: number, years: number): number {
  const r = annualRatePct / 100 / 12
  const n = years * 12
  if (r === 0) return principal / n
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

export function simulate(inp: RentBuyInput): RentBuyResult {
  const downPayment = inp.price * (inp.downPct / 100)
  const loanAmount = inp.price - downPayment + inp.cmhcPremium
  const pmt = monthlyPayment(loanAmount, inp.ratePct, inp.termYears)
  const upfrontCost = downPayment + inp.transferTax + inp.flatClosing
  const pmiMonthly = inp.country === 'US' && inp.downPct < 20 ? (loanAmount * inp.pmiAnnualPct) / 100 / 12 : 0

  const rows: YearRow[] = []
  let balance = loanAmount
  let totalInterest = 0
  let ownCum = upfrontCost
  let rentCum = 0
  let investBalance = 0
  let breakEvenYear: number | null = null
  const r = inp.ratePct / 100 / 12
  const investR = inp.investReturnPct / 100 / 12

  const monthlyOwnFixed = pmt + pmiMonthly + (inp.price * (inp.propertyTaxPct + inp.maintenancePct)) / 100 / 12 + 150

  for (let year = 1; year <= inp.horizonYears; year++) {
    let yearInterest = 0
    for (let m = 0; m < 12; m++) {
      const interest = balance * r
      yearInterest += interest
      balance = Math.max(0, balance - (pmt - interest))
    }
    totalInterest += yearInterest

    const homeValue = inp.price * Math.pow(1 + inp.appreciationPct / 100, year)
    const annualOwn = monthlyOwnFixed * 12
    const annualRent = inp.monthlyRent * 12 * Math.pow(1 + inp.rentGrowthPct / 100, year - 1) + 240

    const diff = annualOwn - annualRent
    investBalance = investBalance * Math.pow(1 + investR, 12) + (diff > 0 ? diff : 0)
    const ownSavings = diff < 0 ? -diff : 0

    ownCum += annualOwn
    rentCum += annualRent

    const equity = homeValue * (1 - inp.sellingCostPct / 100) - balance
    const ownNetCost = ownCum - ownSavings * year - equity
    const rentNetCost = rentCum - (investBalance > 0 ? investBalance : 0)

    const winner = ownNetCost <= rentNetCost ? 'own' : 'rent'
    if (breakEvenYear === null && winner === 'own') breakEvenYear = year

    rows.push({ year, ownNetCost, rentNetCost, homeValue, loanBalance: balance, equity, winner })
  }

  return {
    monthlyMortgage: pmt,
    monthlyOwnCost: monthlyOwnFixed,
    breakEvenYear,
    rows,
    totalInterest,
    loanAmount,
    downPayment,
    upfrontCost,
  }
}
