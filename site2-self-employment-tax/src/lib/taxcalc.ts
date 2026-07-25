import type { FilingStatus, StateTax } from '@/data/taxUS'
import {
  SE_RATE_SS, SE_RATE_MEDICARE, SE_WAGE_BASE_2025,
  ADDL_MEDICARE_RATE, ADDL_MEDICARE_THRESHOLD, STANDARD_DEDUCTION_2025,
  QBI_RATE, FED_BRACKETS_2025, US_STATES,
} from '@/data/taxUS'
import type { ProvinceTax } from '@/data/taxCA'
import {
  CA_FED_BRACKETS_2025, CA_BPA_2025, CPP_RATE_SE, CPP_MAX_PENSIONABLE,
  CPP_BASIC_EXEMPTION, CPP2_RATE_SE, CPP2_CEILING, CA_PROVINCES,
} from '@/data/taxCA'

function progressive(income: number, brackets: [number, number][]): number {
  let tax = 0
  let prev = 0
  for (const [cap, rate] of brackets) {
    if (income <= prev) break
    tax += (Math.min(income, cap) - prev) * rate
    prev = cap
  }
  return tax
}

function progressiveFloored(income: number, brackets: [number, number][]): number {
  let tax = 0
  for (let i = 0; i < brackets.length; i++) {
    const [floor, rate] = brackets[i]
    const nextFloor = i + 1 < brackets.length ? brackets[i + 1][0] : Infinity
    if (income > floor) tax += (Math.min(income, nextFloor) - floor) * rate
  }
  return tax
}

export interface USInput {
  netSEIncome: number
  w2Wages: number
  filingStatus: FilingStatus
  stateCode: string
  priorYearTax: number
  agiOver150k: boolean
}

export interface TaxLine {
  label: string
  amount: number
}

export interface USResult {
  seTax: number
  federalIncomeTax: number
  stateTax: number
  total: number
  quarterly: number
  safeHarborQuarterly: number
  lines: TaxLine[]
  effectiveRate: number
  state: StateTax
  currency: 'USD'
}

export function calcUS(inp: USInput): USResult {
  const seEarnings = inp.netSEIncome * 0.9235
  const ssWages = Math.max(0, SE_WAGE_BASE_2025 - inp.w2Wages)
  const ssTax = Math.min(seEarnings, ssWages) * SE_RATE_SS
  const medicareTax = seEarnings * SE_RATE_MEDICARE
  const addlMedicare =
    Math.max(0, seEarnings + inp.w2Wages - ADDL_MEDICARE_THRESHOLD[inp.filingStatus]) * ADDL_MEDICARE_RATE
  const seTax = ssTax + medicareTax + addlMedicare

  const halfSE = (ssTax + medicareTax) / 2
  const qbi = Math.max(0, (inp.netSEIncome - halfSE)) * QBI_RATE
  const taxable = Math.max(0, inp.netSEIncome + inp.w2Wages - halfSE - STANDARD_DEDUCTION_2025[inp.filingStatus] - qbi)
  const federalIncomeTax = progressive(taxable, FED_BRACKETS_2025[inp.filingStatus])

  const state = US_STATES.find((s) => s.code === inp.stateCode) ?? US_STATES[0]
  const stateTax = progressiveFloored(taxable, state.brackets)

  const total = seTax + federalIncomeTax + stateTax
  const safeHarborFactor = inp.agiOver150k ? 1.1 : 1.0
  const annualSafeHarbor = Math.min(total * 0.9, inp.priorYearTax * safeHarborFactor)

  return {
    seTax, federalIncomeTax, stateTax, total,
    quarterly: total / 4,
    safeHarborQuarterly: Math.max(0, annualSafeHarbor) / 4,
    lines: [
      { label: 'Social Security (12.4%)', amount: ssTax },
      { label: 'Medicare (2.9%)', amount: medicareTax },
      { label: 'Additional Medicare (0.9%)', amount: addlMedicare },
      { label: 'Federal income tax (after QBI + std. deduction)', amount: federalIncomeTax },
      { label: `${state.name} income tax`, amount: stateTax },
    ],
    effectiveRate: inp.netSEIncome > 0 ? total / inp.netSEIncome : 0,
    state,
    currency: 'USD',
  }
}

export interface CAInput {
  netSEIncome: number
  employmentIncome: number
  provinceCode: string
  priorYearTax: number
}

export interface CAResult {
  cpp: number
  federalTax: number
  provincialTax: number
  total: number
  quarterly: number
  safeHarborQuarterly: number
  lines: TaxLine[]
  effectiveRate: number
  province: ProvinceTax
  currency: 'CAD'
}

export function calcCA(inp: CAInput): CAResult {
  const pensionable = Math.max(0, Math.min(inp.netSEIncome, CPP_MAX_PENSIONABLE) - CPP_BASIC_EXEMPTION)
  const cppBase = pensionable * CPP_RATE_SE
  const cpp2 = Math.max(0, Math.min(inp.netSEIncome, CPP2_CEILING) - CPP_MAX_PENSIONABLE) * CPP2_RATE_SE
  const cpp = cppBase + cpp2

  const province = CA_PROVINCES.find((p) => p.code === inp.provinceCode) ?? CA_PROVINCES[0]
  const totalIncome = inp.netSEIncome + inp.employmentIncome
  const cppDeduction = cpp / 2
  const taxable = Math.max(0, totalIncome - cppDeduction)

  const fedGross = progressive(taxable, CA_FED_BRACKETS_2025)
  const fedCredits = Math.min(CA_BPA_2025, taxable) * 0.15 + (cpp - cppDeduction) * 0.15
  const federalTax = Math.max(0, fedGross - fedCredits)

  const provGross = progressive(taxable, province.brackets)
  const provLowest = province.brackets[0][1]
  const provCredits = Math.min(province.bpa, taxable) * provLowest + (cpp - cppDeduction) * provLowest
  const provincialTax = Math.max(0, provGross - provCredits)

  const total = cpp + federalTax + provincialTax
  const annualSafeHarbor = Math.min(total * 0.9, inp.priorYearTax)

  return {
    cpp, federalTax, provincialTax, total,
    quarterly: total / 4,
    safeHarborQuarterly: Math.max(0, annualSafeHarbor) / 4,
    lines: [
      { label: 'CPP contributions (both halves)', amount: cpp },
      { label: 'Federal income tax (after BPA)', amount: federalTax },
      { label: `${province.name} income tax`, amount: provincialTax },
    ],
    effectiveRate: inp.netSEIncome > 0 ? total / inp.netSEIncome : 0,
    province,
    currency: 'CAD',
  }
}
