// EPA efficiency ratings (kWh/100 mi, combined) — fueleconomy.gov published data (2024-2025 model years)
export interface EVModel {
  id: string
  name: string
  kwhPer100Mi: number
}

export const EV_MODELS: EVModel[] = [
  { id: 'custom', name: 'Custom / other (enter efficiency)', kwhPer100Mi: 30 },
  { id: 'model3-rwd', name: 'Tesla Model 3 RWD', kwhPer100Mi: 25 },
  { id: 'model3-lr', name: 'Tesla Model 3 Long Range', kwhPer100Mi: 26 },
  { id: 'modely-rwd', name: 'Tesla Model Y RWD', kwhPer100Mi: 27 },
  { id: 'modely-lr', name: 'Tesla Model Y Long Range', kwhPer100Mi: 28 },
  { id: 'models', name: 'Tesla Model S', kwhPer100Mi: 29 },
  { id: 'cybertruck', name: 'Tesla Cybertruck', kwhPer100Mi: 43 },
  { id: 'ioniq5', name: 'Hyundai Ioniq 5', kwhPer100Mi: 30 },
  { id: 'ioniq6', name: 'Hyundai Ioniq 6', kwhPer100Mi: 25 },
  { id: 'kona', name: 'Hyundai Kona Electric', kwhPer100Mi: 28 },
  { id: 'ev6', name: 'Kia EV6', kwhPer100Mi: 30 },
  { id: 'ev9', name: 'Kia EV9', kwhPer100Mi: 39 },
  { id: 'niro', name: 'Kia Niro EV', kwhPer100Mi: 29 },
  { id: 'id4', name: 'Volkswagen ID.4', kwhPer100Mi: 31 },
  { id: 'mach-e', name: 'Ford Mustang Mach-E', kwhPer100Mi: 32 },
  { id: 'f150-lightning', name: 'Ford F-150 Lightning', kwhPer100Mi: 46 },
  { id: 'equinox-ev', name: 'Chevrolet Equinox EV', kwhPer100Mi: 31 },
  { id: 'blazer-ev', name: 'Chevrolet Blazer EV', kwhPer100Mi: 33 },
  { id: 'bolt', name: 'Chevrolet Bolt EV/EUV', kwhPer100Mi: 29 },
  { id: 'silverado-ev', name: 'Chevrolet Silverado EV', kwhPer100Mi: 44 },
  { id: 'rivian-r1s', name: 'Rivian R1S', kwhPer100Mi: 42 },
  { id: 'rivian-r1t', name: 'Rivian R1T', kwhPer100Mi: 43 },
  { id: 'leaf', name: 'Nissan Leaf', kwhPer100Mi: 30 },
  { id: 'ariya', name: 'Nissan Ariya', kwhPer100Mi: 33 },
  { id: 'bmw-i4', name: 'BMW i4', kwhPer100Mi: 31 },
  { id: 'bmw-ix', name: 'BMW iX', kwhPer100Mi: 36 },
  { id: 'taycan', name: 'Porsche Taycan', kwhPer100Mi: 42 },
  { id: 'lucid-air', name: 'Lucid Air', kwhPer100Mi: 26 },
  { id: 'polestar2', name: 'Polestar 2', kwhPer100Mi: 31 },
  { id: 'solterra-bz4x', name: 'Subaru Solterra / Toyota bZ4X', kwhPer100Mi: 30 },
  { id: 'prologue', name: 'Honda Prologue', kwhPer100Mi: 33 },
  { id: 'lyriq', name: 'Cadillac Lyriq', kwhPer100Mi: 35 },
]

// Average residential electricity rates (¢/kWh) — EIA 2025 state averages (approximate)
export interface RegionRate {
  code: string
  name: string
  country: 'US' | 'CA'
  centsPerKwh: number
  gasPerGal: number // $/gal (US) or $/L (CA)
}

export const REGION_RATES: RegionRate[] = [
  { code: 'US', name: 'US national average', country: 'US', centsPerKwh: 17.5, gasPerGal: 3.30 },
  { code: 'AL', name: 'Alabama', country: 'US', centsPerKwh: 15.6, gasPerGal: 2.95 },
  { code: 'AK', name: 'Alaska', country: 'US', centsPerKwh: 25.0, gasPerGal: 3.70 },
  { code: 'AZ', name: 'Arizona', country: 'US', centsPerKwh: 15.0, gasPerGal: 3.40 },
  { code: 'AR', name: 'Arkansas', country: 'US', centsPerKwh: 12.8, gasPerGal: 2.90 },
  { code: 'CA', name: 'California', country: 'US', centsPerKwh: 31.9, gasPerGal: 4.70 },
  { code: 'CO', name: 'Colorado', country: 'US', centsPerKwh: 15.1, gasPerGal: 3.20 },
  { code: 'CT', name: 'Connecticut', country: 'US', centsPerKwh: 28.8, gasPerGal: 3.35 },
  { code: 'DE', name: 'Delaware', country: 'US', centsPerKwh: 16.3, gasPerGal: 3.15 },
  { code: 'FL', name: 'Florida', country: 'US', centsPerKwh: 15.2, gasPerGal: 3.25 },
  { code: 'GA', name: 'Georgia', country: 'US', centsPerKwh: 14.6, gasPerGal: 3.05 },
  { code: 'HI', name: 'Hawaii', country: 'US', centsPerKwh: 42.4, gasPerGal: 4.60 },
  { code: 'ID', name: 'Idaho', country: 'US', centsPerKwh: 11.7, gasPerGal: 3.40 },
  { code: 'IL', name: 'Illinois', country: 'US', centsPerKwh: 17.2, gasPerGal: 3.45 },
  { code: 'IN', name: 'Indiana', country: 'US', centsPerKwh: 16.0, gasPerGal: 3.20 },
  { code: 'IA', name: 'Iowa', country: 'US', centsPerKwh: 13.3, gasPerGal: 3.05 },
  { code: 'KS', name: 'Kansas', country: 'US', centsPerKwh: 14.2, gasPerGal: 2.95 },
  { code: 'KY', name: 'Kentucky', country: 'US', centsPerKwh: 13.7, gasPerGal: 3.00 },
  { code: 'LA', name: 'Louisiana', country: 'US', centsPerKwh: 12.2, gasPerGal: 2.90 },
  { code: 'ME', name: 'Maine', country: 'US', centsPerKwh: 25.6, gasPerGal: 3.30 },
  { code: 'MD', name: 'Maryland', country: 'US', centsPerKwh: 18.3, gasPerGal: 3.25 },
  { code: 'MA', name: 'Massachusetts', country: 'US', centsPerKwh: 29.5, gasPerGal: 3.30 },
  { code: 'MI', name: 'Michigan', country: 'US', centsPerKwh: 18.5, gasPerGal: 3.25 },
  { code: 'MN', name: 'Minnesota', country: 'US', centsPerKwh: 15.3, gasPerGal: 3.10 },
  { code: 'MS', name: 'Mississippi', country: 'US', centsPerKwh: 13.8, gasPerGal: 2.85 },
  { code: 'MO', name: 'Missouri', country: 'US', centsPerKwh: 12.8, gasPerGal: 2.95 },
  { code: 'MT', name: 'Montana', country: 'US', centsPerKwh: 12.7, gasPerGal: 3.20 },
  { code: 'NE', name: 'Nebraska', country: 'US', centsPerKwh: 11.7, gasPerGal: 3.05 },
  { code: 'NV', name: 'Nevada', country: 'US', centsPerKwh: 16.2, gasPerGal: 3.75 },
  { code: 'NH', name: 'New Hampshire', country: 'US', centsPerKwh: 24.6, gasPerGal: 3.25 },
  { code: 'NJ', name: 'New Jersey', country: 'US', centsPerKwh: 18.9, gasPerGal: 3.20 },
  { code: 'NM', name: 'New Mexico', country: 'US', centsPerKwh: 14.6, gasPerGal: 3.10 },
  { code: 'NY', name: 'New York', country: 'US', centsPerKwh: 24.8, gasPerGal: 3.35 },
  { code: 'NC', name: 'North Carolina', country: 'US', centsPerKwh: 14.4, gasPerGal: 3.05 },
  { code: 'ND', name: 'North Dakota', country: 'US', centsPerKwh: 11.4, gasPerGal: 3.05 },
  { code: 'OH', name: 'Ohio', country: 'US', centsPerKwh: 16.2, gasPerGal: 3.15 },
  { code: 'OK', name: 'Oklahoma', country: 'US', centsPerKwh: 12.4, gasPerGal: 2.85 },
  { code: 'OR', name: 'Oregon', country: 'US', centsPerKwh: 14.9, gasPerGal: 3.90 },
  { code: 'PA', name: 'Pennsylvania', country: 'US', centsPerKwh: 18.0, gasPerGal: 3.40 },
  { code: 'RI', name: 'Rhode Island', country: 'US', centsPerKwh: 28.5, gasPerGal: 3.30 },
  { code: 'SC', name: 'South Carolina', country: 'US', centsPerKwh: 14.5, gasPerGal: 2.95 },
  { code: 'SD', name: 'South Dakota', country: 'US', centsPerKwh: 13.1, gasPerGal: 3.05 },
  { code: 'TN', name: 'Tennessee', country: 'US', centsPerKwh: 13.5, gasPerGal: 2.90 },
  { code: 'TX', name: 'Texas', country: 'US', centsPerKwh: 15.0, gasPerGal: 2.90 },
  { code: 'UT', name: 'Utah', country: 'US', centsPerKwh: 11.6, gasPerGal: 3.30 },
  { code: 'VT', name: 'Vermont', country: 'US', centsPerKwh: 22.6, gasPerGal: 3.35 },
  { code: 'VA', name: 'Virginia', country: 'US', centsPerKwh: 15.1, gasPerGal: 3.10 },
  { code: 'WA', name: 'Washington', country: 'US', centsPerKwh: 12.0, gasPerGal: 4.10 },
  { code: 'WV', name: 'West Virginia', country: 'US', centsPerKwh: 14.8, gasPerGal: 3.10 },
  { code: 'WI', name: 'Wisconsin', country: 'US', centsPerKwh: 16.9, gasPerGal: 3.10 },
  { code: 'WY', name: 'Wyoming', country: 'US', centsPerKwh: 11.9, gasPerGal: 3.10 },
  { code: 'DC', name: 'District of Columbia', country: 'US', centsPerKwh: 18.4, gasPerGal: 3.50 },
  { code: 'CA', name: 'Canada national average', country: 'CA', centsPerKwh: 15.0, gasPerGal: 1.55 },
  { code: 'AB', name: 'Alberta', country: 'CA', centsPerKwh: 18.0, gasPerGal: 1.45 },
  { code: 'BC', name: 'British Columbia', country: 'CA', centsPerKwh: 13.5, gasPerGal: 1.75 },
  { code: 'MB', name: 'Manitoba', country: 'CA', centsPerKwh: 10.5, gasPerGal: 1.50 },
  { code: 'NB', name: 'New Brunswick', country: 'CA', centsPerKwh: 14.0, gasPerGal: 1.60 },
  { code: 'NL', name: 'Newfoundland and Labrador', country: 'CA', centsPerKwh: 15.5, gasPerGal: 1.65 },
  { code: 'NS', name: 'Nova Scotia', country: 'CA', centsPerKwh: 17.5, gasPerGal: 1.65 },
  { code: 'ON', name: 'Ontario', country: 'CA', centsPerKwh: 14.1, gasPerGal: 1.55 },
  { code: 'PE', name: 'Prince Edward Island', country: 'CA', centsPerKwh: 17.0, gasPerGal: 1.65 },
  { code: 'QC', name: 'Quebec', country: 'CA', centsPerKwh: 8.5, gasPerGal: 1.60 },
  { code: 'SK', name: 'Saskatchewan', country: 'CA', centsPerKwh: 16.5, gasPerGal: 1.55 },
]

export const CHARGER_PRESETS = [
  { id: 'budget', name: 'Budget (Emporia / Grizzl-E, ~$400 + basic install)', cost: 900 },
  { id: 'mid', name: 'Mid-range (ChargePoint Home Flex / Wallbox, ~$550 + standard install)', cost: 1500 },
  { id: 'premium', name: 'Premium (hardwired, panel upgrade likely)', cost: 3000 },
  { id: 'custom', name: 'Custom (enter your quote)', cost: 0 },
]

export const TOU_OFFPEAK_FACTOR = 0.5
