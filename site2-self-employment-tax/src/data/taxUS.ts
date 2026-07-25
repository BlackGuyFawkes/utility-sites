// 2025 US tax data (IRS published figures). For estimation only.
export type FilingStatus = 'single' | 'married' | 'head'

export const SE_RATE_SS = 0.124
export const SE_RATE_MEDICARE = 0.029
export const SE_WAGE_BASE_2025 = 176100
export const ADDL_MEDICARE_RATE = 0.009
export const ADDL_MEDICARE_THRESHOLD: Record<FilingStatus, number> = {
  single: 200000,
  married: 250000,
  head: 200000,
}
export const STANDARD_DEDUCTION_2025: Record<FilingStatus, number> = {
  single: 15000,
  married: 30000,
  head: 22500,
}
export const QBI_RATE = 0.2

export const FED_BRACKETS_2025: Record<FilingStatus, [number, number][]> = {
  single: [
    [11925, 0.1], [48475, 0.12], [103350, 0.22], [197300, 0.24],
    [250525, 0.32], [626350, 0.35], [Infinity, 0.37],
  ],
  married: [
    [23850, 0.1], [96950, 0.12], [206700, 0.22], [394600, 0.24],
    [501050, 0.32], [751600, 0.35], [Infinity, 0.37],
  ],
  head: [
    [17000, 0.1], [64850, 0.12], [103350, 0.22], [197300, 0.24],
    [250500, 0.32], [626350, 0.35], [Infinity, 0.37],
  ],
}

export interface StateTax {
  code: string
  name: string
  brackets: [number, number][]
  note?: string
}

const flat = (code: string, name: string, rate: number, note?: string): StateTax => ({
  code, name, brackets: [[0, rate]], note,
})
const prog = (code: string, name: string, brackets: [number, number][], note?: string): StateTax => ({
  code, name, brackets, note,
})

export const US_STATES: StateTax[] = [
  flat('NONE', 'No state income tax (AK, FL, NV, SD, TN, TX, WA, WY)', 0),
  flat('AL', 'Alabama', 0.05, 'Top rate 5%'),
  flat('AZ', 'Arizona', 0.025),
  flat('AR', 'Arkansas', 0.044, 'Top rate 4.4%'),
  prog('CA', 'California', [[0, 0.01], [10412, 0.02], [24684, 0.04], [38959, 0.06], [54081, 0.08], [68250, 0.093], [349137, 0.103], [418961, 0.113], [698271, 0.123], [1000000, 0.133]]),
  flat('CO', 'Colorado', 0.044),
  prog('CT', 'Connecticut', [[0, 0.02], [10000, 0.045], [50000, 0.055], [100000, 0.06], [200000, 0.065], [250000, 0.069], [500000, 0.0699]]),
  prog('DE', 'Delaware', [[0, 0.0], [2000, 0.022], [5000, 0.039], [10000, 0.048], [20000, 0.052], [25000, 0.0555], [60000, 0.066]]),
  prog('GA', 'Georgia', [[0, 0.0539]], 'Flat 5.39% (2025)'),
  prog('HI', 'Hawaii', [[0, 0.014], [2400, 0.032], [4800, 0.055], [9600, 0.064], [14400, 0.068], [19200, 0.072], [24000, 0.076], [36000, 0.079], [48000, 0.0825], [150000, 0.09], [175000, 0.1], [200000, 0.11]]),
  flat('ID', 'Idaho', 0.05695),
  flat('IL', 'Illinois', 0.0495),
  flat('IN', 'Indiana', 0.03),
  prog('IA', 'Iowa', [[0, 0.038]], 'Flat 3.8% (2025)'),
  prog('KS', 'Kansas', [[0, 0.052], [23000, 0.0558]], 'Condensed 2025 brackets'),
  prog('KY', 'Kentucky', [[0, 0.04]]),
  prog('LA', 'Louisiana', [[0, 0.03]], 'Flat 3% (2025)'),
  prog('ME', 'Maine', [[0, 0.058], [26050, 0.0675], [61600, 0.0715]]),
  prog('MD', 'Maryland', [[0, 0.02], [1000, 0.03], [2000, 0.04], [3000, 0.0475], [100000, 0.05], [125000, 0.0525], [150000, 0.055], [250000, 0.0575]], 'Plus county tax 2.25%–3.2% — not included'),
  prog('MA', 'Massachusetts', [[0, 0.05], [1000000, 0.09]], '4% surtax over $1M'),
  prog('MI', 'Michigan', [[0, 0.0425]]),
  prog('MN', 'Minnesota', [[0, 0.0535], [31690, 0.068], [104090, 0.0785], [193240, 0.0985]]),
  prog('MS', 'Mississippi', [[0, 0.047]], '4.7% over $10k; $10k exempt'),
  prog('MO', 'Missouri', [[0, 0.0], [1273, 0.02], [2546, 0.025], [3819, 0.03], [5092, 0.035], [6365, 0.04], [7638, 0.045], [8911, 0.048]]),
  prog('MT', 'Montana', [[0, 0.047], [20500, 0.059]]),
  prog('NE', 'Nebraska', [[0, 0.0246], [3900, 0.0351], [23280, 0.0501], [37360, 0.0584]]),
  prog('NH', 'New Hampshire', [[0, 0]], 'I&D tax repealed 2025 — no tax on wages/SE income'),
  prog('NJ', 'New Jersey', [[0, 0.014], [20000, 0.0175], [35000, 0.035], [40000, 0.05525], [75000, 0.0637], [500000, 0.0897], [1000000, 0.1075]]),
  prog('NM', 'New Mexico', [[0, 0.017], [5500, 0.032], [11000, 0.047], [16000, 0.049], [210000, 0.059]]),
  prog('NY', 'New York', [[0, 0.04], [8500, 0.045], [11700, 0.0525], [13900, 0.0585], [80650, 0.0625], [215400, 0.0685], [1077550, 0.0965], [5000000, 0.103], [25000000, 0.109]]),
  flat('NC', 'North Carolina', 0.0425),
  prog('ND', 'North Dakota', [[0, 0.0195], [44725, 0.025]]),
  prog('OH', 'Ohio', [[0, 0.0], [26050, 0.02765], [100000, 0.035]], 'First $26,050 untaxed'),
  prog('OK', 'Oklahoma', [[0, 0.0025], [1000, 0.0075], [2500, 0.0175], [3750, 0.0275], [4900, 0.0375], [7200, 0.0475]]),
  prog('OR', 'Oregon', [[0, 0.0475], [4300, 0.0675], [10750, 0.0875], [125000, 0.099]]),
  flat('PA', 'Pennsylvania', 0.0307),
  prog('RI', 'Rhode Island', [[0, 0.0375], [48250, 0.0475], [110050, 0.0599]]),
  prog('SC', 'South Carolina', [[0, 0.0], [3460, 0.03], [17330, 0.062]]),
  flat('UT', 'Utah', 0.0455),
  prog('VT', 'Vermont', [[0, 0.0335], [45400, 0.066], [110050, 0.076], [229550, 0.0875]]),
  prog('VA', 'Virginia', [[0, 0.02], [3000, 0.03], [5000, 0.05], [17000, 0.0575]]),
  prog('WV', 'West Virginia', [[0, 0.0236], [10000, 0.0315], [25000, 0.0354], [40000, 0.0472], [60000, 0.0512]]),
  prog('WI', 'Wisconsin', [[0, 0.035], [14320, 0.044], [28640, 0.053], [315310, 0.0765]]),
  prog('DC', 'District of Columbia', [[0, 0.04], [10000, 0.06], [40000, 0.065], [60000, 0.085], [250000, 0.0925], [500000, 0.0975], [1000000, 0.1075]]),
]
