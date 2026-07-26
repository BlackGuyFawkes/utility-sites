export interface CompanyMetric {
  ticker: string
  company: string
  sector: string
  description: string
  cik: string
  secUrl: string
  fiscalYear: number
  filingDate: string
  period: string
  revenue: number | null
  revenueGrowth: number | null
  grossProfit: number | null
  operatingIncome: number | null
  netIncome: number | null
  assets: number | null
  liabilities: number | null
  equity: number | null
  operatingCashFlow: number | null
  capex: number | null
  freeCashFlow: number | null
  grossMargin: number | null
  operatingMargin: number | null
  netMargin: number | null
  ocfMargin: number | null
  equityRatio: number | null
  liabilityRatio: number | null
}

export type MetricKey = 'revenue' | 'netIncome' | 'freeCashFlow' | 'operatingCashFlow' | 'assets' | 'revenueGrowth' | 'operatingMargin' | 'netMargin' | 'ocfMargin' | 'equityRatio'

export const COMPANIES: CompanyMetric[] = [
  {
    "ticker": "AAPL",
    "company": "Apple Inc.",
    "sector": "Technology",
    "description": "Consumer hardware, software, and services ecosystem.",
    "cik": "320193",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/320193/0000320193-25-000079-index.html",
    "fiscalYear": 2025,
    "filingDate": "2025-10-31",
    "period": "2025-09-27 (FY)",
    "revenue": 416161000000.0,
    "revenueGrowth": 6.43,
    "grossProfit": 195201000000.0,
    "operatingIncome": 133050000000.0,
    "netIncome": 112010000000.0,
    "assets": 359241000000.0,
    "liabilities": 285508000000.0,
    "equity": 73733000000.0,
    "operatingCashFlow": 111482000000.0,
    "capex": -12715000000.0,
    "freeCashFlow": 98767000000.0,
    "grossMargin": 46.91,
    "operatingMargin": 31.97,
    "netMargin": 26.92,
    "ocfMargin": 26.79,
    "equityRatio": 20.52,
    "liabilityRatio": 79.48
  },
  {
    "ticker": "MSFT",
    "company": "Microsoft Corporation",
    "sector": "Technology",
    "description": "Cloud, enterprise software, AI infrastructure, and productivity platforms.",
    "cik": "789019",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/789019/0000950170-25-100235-index.html",
    "fiscalYear": 2025,
    "filingDate": "2025-07-30",
    "period": "2025-06-30 (FY)",
    "revenue": 281724000000.0,
    "revenueGrowth": 14.93,
    "grossProfit": 193893000000.0,
    "operatingIncome": 128528000000.0,
    "netIncome": 101832000000.0,
    "assets": 619003000000.0,
    "liabilities": 275524000000.0,
    "equity": 343479000000.0,
    "operatingCashFlow": 136162000000.0,
    "capex": -64551000000.0,
    "freeCashFlow": 71611000000.0,
    "grossMargin": 68.82,
    "operatingMargin": 45.62,
    "netMargin": 36.15,
    "ocfMargin": 48.33,
    "equityRatio": 55.49,
    "liabilityRatio": 44.51
  },
  {
    "ticker": "GOOGL",
    "company": "Alphabet Inc.",
    "sector": "Communication Services",
    "description": "Search, advertising, YouTube, cloud, and AI products.",
    "cik": "1652044",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/1652044/0001652044-26-000018-index.html",
    "fiscalYear": 2025,
    "filingDate": "2026-02-05",
    "period": "2025-12-31 (FY)",
    "revenue": 402836000000.0,
    "revenueGrowth": 15.09,
    "grossProfit": null,
    "operatingIncome": 129039000000.0,
    "netIncome": 132170000000.0,
    "assets": 595281000000.0,
    "liabilities": 180016000000.0,
    "equity": 415265000000.0,
    "operatingCashFlow": 164713000000.0,
    "capex": -91447000000.0,
    "freeCashFlow": 73266000000.0,
    "grossMargin": null,
    "operatingMargin": 32.03,
    "netMargin": 32.81,
    "ocfMargin": 40.89,
    "equityRatio": 69.76,
    "liabilityRatio": 30.24
  },
  {
    "ticker": "NVDA",
    "company": "NVIDIA Corporation",
    "sector": "Semiconductors",
    "description": "Accelerated computing, GPUs, networking, and AI infrastructure.",
    "cik": "1045810",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/1045810/0001045810-26-000021-index.html",
    "fiscalYear": 2026,
    "filingDate": "2026-02-25",
    "period": "2026-01-25 (FY)",
    "revenue": 215938000000.0,
    "revenueGrowth": 65.47,
    "grossProfit": 153463000000.0,
    "operatingIncome": 130387000000.0,
    "netIncome": 120067000000.0,
    "assets": 206803000000.0,
    "liabilities": 49510000000.0,
    "equity": 157293000000.0,
    "operatingCashFlow": 102718000000.0,
    "capex": -6042000000.0,
    "freeCashFlow": 96676000000.0,
    "grossMargin": 71.07,
    "operatingMargin": 60.38,
    "netMargin": 55.6,
    "ocfMargin": 47.57,
    "equityRatio": 76.06,
    "liabilityRatio": 23.94
  },
  {
    "ticker": "AMZN",
    "company": "Amazon.com, Inc.",
    "sector": "Consumer & Cloud",
    "description": "E-commerce, logistics, advertising, devices, and AWS cloud services.",
    "cik": "1018724",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/1018724/0001018724-26-000004-index.html",
    "fiscalYear": 2025,
    "filingDate": "2026-02-06",
    "period": "2025-12-31 (FY)",
    "revenue": 716924000000.0,
    "revenueGrowth": 12.38,
    "grossProfit": null,
    "operatingIncome": 79975000000.0,
    "netIncome": 77670000000.0,
    "assets": 818042000000.0,
    "liabilities": 406977000000.0,
    "equity": 411065000000.0,
    "operatingCashFlow": 139514000000.0,
    "capex": -131819000000.0,
    "freeCashFlow": 7695000000.0,
    "grossMargin": null,
    "operatingMargin": 11.16,
    "netMargin": 10.83,
    "ocfMargin": 19.46,
    "equityRatio": 50.25,
    "liabilityRatio": 49.75
  },
  {
    "ticker": "JPM",
    "company": "JPMorgan Chase & Co.",
    "sector": "Financials",
    "description": "Diversified banking, markets, payments, cards, and asset management.",
    "cik": "19617",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/19617/0001628280-26-008131-index.html",
    "fiscalYear": 2025,
    "filingDate": "2026-02-13",
    "period": "2025-12-31 (FY)",
    "revenue": 182447000000.0,
    "revenueGrowth": 2.75,
    "grossProfit": null,
    "operatingIncome": null,
    "netIncome": 57048000000.0,
    "assets": 4424900000000.0,
    "liabilities": 4062462000000.0,
    "equity": 362438000000.0,
    "operatingCashFlow": -147782000000.0,
    "capex": null,
    "freeCashFlow": null,
    "grossMargin": null,
    "operatingMargin": null,
    "netMargin": 31.27,
    "ocfMargin": -81.0,
    "equityRatio": 8.19,
    "liabilityRatio": 91.81
  },
  {
    "ticker": "XOM",
    "company": "Exxon Mobil Corporation",
    "sector": "Energy",
    "description": "Integrated oil, gas, chemicals, and low-carbon solutions.",
    "cik": "34088",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/34088/0000034088-26-000045-index.html",
    "fiscalYear": 2025,
    "filingDate": "2026-02-18",
    "period": "2025-12-31 (FY)",
    "revenue": 332238000000.0,
    "revenueGrowth": -4.96,
    "grossProfit": null,
    "operatingIncome": null,
    "netIncome": 28844000000.0,
    "assets": 448980000000.0,
    "liabilities": 182354000000.0,
    "equity": 266626000000.0,
    "operatingCashFlow": 51970000000.0,
    "capex": -28358000000.0,
    "freeCashFlow": 23612000000.0,
    "grossMargin": null,
    "operatingMargin": null,
    "netMargin": 8.68,
    "ocfMargin": 15.64,
    "equityRatio": 59.38,
    "liabilityRatio": 40.62
  },
  {
    "ticker": "WMT",
    "company": "Walmart Inc.",
    "sector": "Consumer Staples",
    "description": "Retail, grocery, marketplace, advertising, and omnichannel commerce.",
    "cik": "104169",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/104169/0000104169-26-000055-index.html",
    "fiscalYear": 2026,
    "filingDate": "2026-03-13",
    "period": "2026-01-31 (FY)",
    "revenue": 706413000000.0,
    "revenueGrowth": 4.73,
    "grossProfit": null,
    "operatingIncome": 29825000000.0,
    "netIncome": 21893000000.0,
    "assets": 284668000000.0,
    "liabilities": 185051000000.0,
    "equity": 99617000000.0,
    "operatingCashFlow": 41565000000.0,
    "capex": -26642000000.0,
    "freeCashFlow": 14923000000.0,
    "grossMargin": null,
    "operatingMargin": 4.22,
    "netMargin": 3.1,
    "ocfMargin": 5.88,
    "equityRatio": 34.99,
    "liabilityRatio": 65.01
  },
  {
    "ticker": "COST",
    "company": "Costco Wholesale Corporation",
    "sector": "Consumer Staples",
    "description": "Membership warehouse retail with global club operations.",
    "cik": "909832",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/909832/0000909832-25-000101-index.html",
    "fiscalYear": 2025,
    "filingDate": "2025-10-08",
    "period": "2025-08-31 (FY)",
    "revenue": 275235000000.0,
    "revenueGrowth": 8.17,
    "grossProfit": null,
    "operatingIncome": 10383000000.0,
    "netIncome": 10818000000.0,
    "assets": 77099000000.0,
    "liabilities": 47935000000.0,
    "equity": 29164000000.0,
    "operatingCashFlow": 13335000000.0,
    "capex": -5498000000.0,
    "freeCashFlow": 7837000000.0,
    "grossMargin": null,
    "operatingMargin": 3.77,
    "netMargin": 3.93,
    "ocfMargin": 4.84,
    "equityRatio": 37.83,
    "liabilityRatio": 62.17
  },
  {
    "ticker": "UNH",
    "company": "UnitedHealth Group Incorporated",
    "sector": "Health Care",
    "description": "Health insurance, Optum care delivery, analytics, and pharmacy services.",
    "cik": "731766",
    "secUrl": "https://www.sec.gov/Archives/edgar/data/731766/0000731766-26-000062-index.html",
    "fiscalYear": 2025,
    "filingDate": "2026-03-02",
    "period": "2025-12-31 (FY)",
    "revenue": 447567000000.0,
    "revenueGrowth": 11.81,
    "grossProfit": null,
    "operatingIncome": 18964000000.0,
    "netIncome": 12056000000.0,
    "assets": 309581000000.0,
    "liabilities": 207883000000.0,
    "equity": 100090000000.0,
    "operatingCashFlow": 19697000000.0,
    "capex": -3622000000.0,
    "freeCashFlow": 16075000000.0,
    "grossMargin": null,
    "operatingMargin": 4.24,
    "netMargin": 2.69,
    "ocfMargin": 4.4,
    "equityRatio": 32.33,
    "liabilityRatio": 67.15
  }
]

export const METRIC_LABELS: Record<MetricKey, string> = {
  revenue: 'Revenue',
  netIncome: 'Net income',
  freeCashFlow: 'Free cash flow',
  operatingCashFlow: 'Operating cash flow',
  assets: 'Total assets',
  revenueGrowth: 'Revenue growth',
  operatingMargin: 'Operating margin',
  netMargin: 'Net margin',
  ocfMargin: 'Operating cash-flow margin',
  equityRatio: 'Equity ratio',
}

export function metricValue(company: CompanyMetric, metric: MetricKey): number | null {
  return company[metric]
}

export function formatMoney(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: Math.abs(value) >= 100_000_000_000 ? 1 : 2,
  }).format(value)
}

export function formatPercent(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—'
  return `${value.toFixed(1)}%`
}

export function formatMetric(value: number | null, metric: MetricKey): string {
  return metric.includes('Margin') || metric.includes('Growth') || metric.includes('Ratio') ? formatPercent(value) : formatMoney(value)
}

export function financialQualityScore(company: CompanyMetric): number {
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
  const net = company.netMargin == null ? 50 : clamp(((company.netMargin + 10) / 50) * 100, 0, 100)
  const operating = company.operatingMargin == null ? 50 : clamp(((company.operatingMargin + 5) / 65) * 100, 0, 100)
  const growth = company.revenueGrowth == null ? 50 : clamp(((company.revenueGrowth + 10) / 75) * 100, 0, 100)
  const cash = company.ocfMargin == null ? 50 : clamp(((company.ocfMargin + 20) / 55) * 100, 0, 100)
  const balance = company.equityRatio == null ? 50 : clamp((company.equityRatio / 80) * 100, 0, 100)
  return Math.round(net * 0.22 + operating * 0.2 + growth * 0.2 + cash * 0.2 + balance * 0.18)
}

export function sectorAverages(sector: string): Partial<Record<MetricKey, number>> {
  const peers = COMPANIES.filter((company) => company.sector === sector)
  const metrics: MetricKey[] = ['revenue', 'netIncome', 'freeCashFlow', 'operatingCashFlow', 'assets', 'revenueGrowth', 'operatingMargin', 'netMargin', 'ocfMargin', 'equityRatio']
  return Object.fromEntries(metrics.map((metric) => {
    const values = peers.map((company) => company[metric]).filter((value): value is number => value != null)
    return [metric, values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined]
  }))
}
