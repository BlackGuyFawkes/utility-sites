// Engine oil specifications compiled from published owner manual / OEM service data.
// Capacities are with filter, approximate. ALWAYS verify against your owner's manual and dipstick.
export interface OilSpec {
  make: string
  model: string
  years: string
  engine: string
  capacityQt: number
  viscosity: string
  spec: string
  note?: string
}

export const OIL_DB: OilSpec[] = [
  // TOYOTA
  { make: 'Toyota', model: 'Camry', years: '2018–2025', engine: '2.5L I4 (A25A)', capacityQt: 4.8, viscosity: '0W-16', spec: 'API SP / ILSAC GF-6B' },
  { make: 'Toyota', model: 'Camry', years: '2012–2017', engine: '2.5L I4 (2AR-FE)', capacityQt: 4.6, viscosity: '0W-20', spec: 'API SN / ILSAC GF-5' },
  { make: 'Toyota', model: 'Camry', years: '2018–2024', engine: '3.5L V6 (2GR-FKS)', capacityQt: 5.7, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Toyota', model: 'Corolla', years: '2020–2025', engine: '2.0L I4 (M20A)', capacityQt: 4.4, viscosity: '0W-16', spec: 'API SP / ILSAC GF-6B' },
  { make: 'Toyota', model: 'Corolla', years: '2014–2019', engine: '1.8L I4 (2ZR-FE)', capacityQt: 4.4, viscosity: '0W-20', spec: 'API SN / ILSAC GF-5' },
  { make: 'Toyota', model: 'RAV4', years: '2019–2025', engine: '2.5L I4 (A25A)', capacityQt: 4.8, viscosity: '0W-16', spec: 'API SP / ILSAC GF-6B' },
  { make: 'Toyota', model: 'RAV4 Hybrid', years: '2019–2025', engine: '2.5L I4 hybrid (A25A-FXS)', capacityQt: 4.8, viscosity: '0W-16', spec: 'API SP / ILSAC GF-6B' },
  { make: 'Toyota', model: 'Highlander', years: '2020–2025', engine: '3.5L V6 (2GR-FKS)', capacityQt: 5.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Toyota', model: 'Tacoma', years: '2016–2023', engine: '3.5L V6 (2GR-FKS)', capacityQt: 6.2, viscosity: '0W-20', spec: 'API SN / ILSAC GF-5' },
  { make: 'Toyota', model: 'Tacoma', years: '2016–2023', engine: '2.7L I4 (2TR-FE)', capacityQt: 6.2, viscosity: '0W-20', spec: 'API SN / ILSAC GF-5' },
  { make: 'Toyota', model: 'Tundra', years: '2022–2025', engine: '3.4L twin-turbo V6 (V35A)', capacityQt: 7.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A', note: 'Verify — early TSBs noted capacity revisions.' },
  { make: 'Toyota', model: 'Tundra', years: '2007–2021', engine: '5.7L V8 (3UR-FE)', capacityQt: 7.9, viscosity: '0W-20', spec: 'API SN' },
  { make: 'Toyota', model: '4Runner', years: '2010–2024', engine: '4.0L V6 (1GR-FE)', capacityQt: 6.6, viscosity: '0W-20', spec: 'API SN' },
  { make: 'Toyota', model: 'Prius', years: '2016–2022', engine: '1.8L hybrid (2ZR-FXE)', capacityQt: 4.4, viscosity: '0W-16', spec: 'API SN / ILSAC GF-5' },
  // HONDA
  { make: 'Honda', model: 'Civic', years: '2016–2025', engine: '1.5L turbo (L15B)', capacityQt: 3.7, viscosity: '0W-20', spec: 'API SP / Honda HTO-06 (turbo)' },
  { make: 'Honda', model: 'Civic', years: '2016–2025', engine: '2.0L I4 (K20C2)', capacityQt: 4.4, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Honda', model: 'Accord', years: '2018–2025', engine: '1.5L turbo (L15B)', capacityQt: 3.7, viscosity: '0W-20', spec: 'API SP / Honda HTO-06 (turbo)' },
  { make: 'Honda', model: 'Accord', years: '2018–2022', engine: '2.0L turbo (K20C4)', capacityQt: 4.6, viscosity: '0W-20', spec: 'API SP / Honda HTO-06 (turbo)' },
  { make: 'Honda', model: 'CR-V', years: '2017–2025', engine: '1.5L turbo (L15B)', capacityQt: 3.7, viscosity: '0W-20', spec: 'API SP / Honda HTO-06 (turbo)', note: 'Fuel dilution TSB in cold climates — shorten intervals.' },
  { make: 'Honda', model: 'Pilot', years: '2016–2025', engine: '3.5L V6 (J35Y)', capacityQt: 5.7, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Honda', model: 'HR-V', years: '2016–2025', engine: '1.8L/2.0L I4', capacityQt: 3.7, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Honda', model: 'Odyssey', years: '2018–2025', engine: '3.5L V6 (J35Y)', capacityQt: 5.7, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  // FORD
  { make: 'Ford', model: 'F-150', years: '2021–2025', engine: '5.0L V8 (Coyote)', capacityQt: 7.75, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'F-150', years: '2021–2025', engine: '3.5L EcoBoost V6', capacityQt: 6.0, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'F-150', years: '2021–2025', engine: '2.7L EcoBoost V6', capacityQt: 6.0, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'F-150', years: '2015–2020', engine: '5.0L V8 (Coyote)', capacityQt: 8.8, viscosity: '5W-20', spec: 'Ford WSS-M2C945-A' },
  { make: 'Ford', model: 'Mustang', years: '2018–2025', engine: '5.0L V8 (Coyote)', capacityQt: 10.0, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'Explorer', years: '2020–2025', engine: '2.3L EcoBoost I4', capacityQt: 5.7, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'Escape', years: '2020–2025', engine: '1.5L EcoBoost I3', capacityQt: 5.0, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'Bronco', years: '2021–2025', engine: '2.3L EcoBoost I4', capacityQt: 5.7, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  { make: 'Ford', model: 'Maverick', years: '2022–2025', engine: '2.0L EcoBoost I4', capacityQt: 5.7, viscosity: '5W-30', spec: 'Ford WSS-M2C961-A1' },
  // CHEVROLET / GMC
  { make: 'Chevrolet', model: 'Silverado 1500', years: '2019–2025', engine: '5.3L V8 (L84)', capacityQt: 8.0, viscosity: '0W-20', spec: 'dexos1 Gen 3' },
  { make: 'Chevrolet', model: 'Silverado 1500', years: '2019–2025', engine: '6.2L V8 (L87)', capacityQt: 8.0, viscosity: '0W-20', spec: 'dexos1 Gen 3' },
  { make: 'Chevrolet', model: 'Silverado 1500', years: '2014–2018', engine: '5.3L V8 (L83)', capacityQt: 8.0, viscosity: '0W-20', spec: 'dexos1 Gen 2' },
  { make: 'Chevrolet', model: 'Silverado 1500', years: '2019–2025', engine: '2.7L turbo I4 (L3B)', capacityQt: 6.0, viscosity: '5W-30', spec: 'dexos1 Gen 3' },
  { make: 'GMC', model: 'Sierra 1500', years: '2019–2025', engine: '5.3L V8 (L84)', capacityQt: 8.0, viscosity: '0W-20', spec: 'dexos1 Gen 3' },
  { make: 'Chevrolet', model: 'Equinox', years: '2018–2025', engine: '1.5L turbo (LYX)', capacityQt: 5.3, viscosity: '0W-20', spec: 'dexos1 Gen 3' },
  { make: 'Chevrolet', model: 'Malibu', years: '2016–2024', engine: '1.5L turbo (LFV)', capacityQt: 4.2, viscosity: '0W-20', spec: 'dexos1 Gen 2/3' },
  { make: 'Chevrolet', model: 'Tahoe', years: '2021–2025', engine: '5.3L V8 (L84)', capacityQt: 8.0, viscosity: '0W-20', spec: 'dexos1 Gen 3' },
  { make: 'Chevrolet', model: 'Corvette', years: '2020–2025', engine: '6.2L V8 (LT2)', capacityQt: 7.5, viscosity: '0W-40', spec: 'dexos2 / GM 4718M', note: 'Dry-sump — check per manual procedure.' },
  // RAM / JEEP
  { make: 'Ram', model: '1500', years: '2019–2025', engine: '3.6L V6 eTorque', capacityQt: 5.0, viscosity: '0W-20', spec: 'FCA MS-6395' },
  { make: 'Ram', model: '1500', years: '2013–2018', engine: '5.7L HEMI V8', capacityQt: 7.0, viscosity: '5W-20', spec: 'FCA MS-6395' },
  { make: 'Ram', model: '1500', years: '2025', engine: '3.0L Hurricane I6', capacityQt: 7.5, viscosity: '5W-30', spec: 'FCA MS-13340', note: 'New engine — verify with dealer TSBs.' },
  { make: 'Jeep', model: 'Wrangler', years: '2018–2025', engine: '3.6L V6', capacityQt: 5.0, viscosity: '0W-20', spec: 'FCA MS-6395' },
  { make: 'Jeep', model: 'Wrangler', years: '2012–2017', engine: '3.6L V6', capacityQt: 6.0, viscosity: '5W-20', spec: 'Chrysler MS-6395' },
  { make: 'Jeep', model: 'Grand Cherokee', years: '2022–2025', engine: '3.6L V6', capacityQt: 5.0, viscosity: '0W-20', spec: 'FCA MS-6395' },
  // NISSAN
  { make: 'Nissan', model: 'Altima', years: '2019–2025', engine: '2.5L I4 (PR25DD)', capacityQt: 4.9, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Nissan', model: 'Rogue', years: '2021–2025', engine: '1.5L VC-Turbo I3', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Nissan', model: 'Rogue', years: '2014–2020', engine: '2.5L I4 (QR25DE)', capacityQt: 4.9, viscosity: '0W-20', spec: 'API SN' },
  { make: 'Nissan', model: 'Sentra', years: '2020–2025', engine: '2.0L I4 (MR20DD)', capacityQt: 4.1, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Nissan', model: 'Frontier', years: '2022–2025', engine: '3.8L V6 (VQ38DD)', capacityQt: 6.1, viscosity: '0W-20', spec: 'API SP' },
  // HYUNDAI / KIA
  { make: 'Hyundai', model: 'Elantra', years: '2021–2025', engine: '2.0L I4 (Smartstream)', capacityQt: 4.2, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Hyundai', model: 'Sonata', years: '2020–2025', engine: '2.5L I4 (Smartstream)', capacityQt: 5.1, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Hyundai', model: 'Tucson', years: '2022–2025', engine: '2.5L I4 (Smartstream)', capacityQt: 5.1, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Hyundai', model: 'Santa Fe', years: '2021–2025', engine: '2.5L turbo (Smartstream)', capacityQt: 6.1, viscosity: '0W-30', spec: 'API SP', note: 'Turbo engines — use full synthetic, 5k intervals.' },
  { make: 'Kia', model: 'Telluride', years: '2020–2025', engine: '3.8L V6 (Lambda II)', capacityQt: 6.9, viscosity: '5W-30', spec: 'API SP' },
  { make: 'Kia', model: 'K5', years: '2021–2025', engine: '1.6L turbo (Smartstream)', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Kia', model: 'Sportage', years: '2023–2025', engine: '2.5L I4 (Smartstream)', capacityQt: 5.1, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  // SUBARU
  { make: 'Subaru', model: 'Outback', years: '2020–2025', engine: '2.5L flat-4 (FB25D)', capacityQt: 4.4, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Subaru', model: 'Outback XT', years: '2020–2025', engine: '2.4L turbo flat-4 (FA24F)', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP', note: 'Turbo — full synthetic, strict intervals.' },
  { make: 'Subaru', model: 'Forester', years: '2019–2025', engine: '2.5L flat-4 (FB25D)', capacityQt: 4.4, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Subaru', model: 'Crosstrek', years: '2018–2025', engine: '2.0L/2.5L flat-4', capacityQt: 4.4, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Subaru', model: 'WRX', years: '2022–2025', engine: '2.4L turbo flat-4 (FA24F)', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP', note: 'Many owners run 5W-30 — see BITOG discussions.' },
  // MAZDA
  { make: 'Mazda', model: 'Mazda3', years: '2019–2025', engine: '2.5L SkyActiv-G', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Mazda', model: 'CX-5', years: '2018–2025', engine: '2.5L SkyActiv-G', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Mazda', model: 'CX-5 Turbo', years: '2019–2025', engine: '2.5L turbo SkyActiv', capacityQt: 5.1, viscosity: '5W-30', spec: 'API SP' },
  { make: 'Mazda', model: 'CX-50', years: '2023–2025', engine: '2.5L SkyActiv-G', capacityQt: 4.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  // VOLKSWAGEN / AUDI
  { make: 'Volkswagen', model: 'Tiguan', years: '2018–2025', engine: '2.0L TSI (EA888)', capacityQt: 6.3, viscosity: '0W-20', spec: 'VW 508 00/509 00' },
  { make: 'Volkswagen', model: 'Jetta', years: '2019–2025', engine: '1.5L TSI (EA211)', capacityQt: 4.2, viscosity: '0W-20', spec: 'VW 508 00/509 00' },
  { make: 'Volkswagen', model: 'Atlas', years: '2018–2025', engine: '2.0L TSI (EA888)', capacityQt: 6.3, viscosity: '0W-20', spec: 'VW 508 00/509 00' },
  { make: 'Volkswagen', model: 'Golf GTI', years: '2022–2025', engine: '2.0L TSI (EA888 evo4)', capacityQt: 6.3, viscosity: '0W-20', spec: 'VW 508 00/509 00' },
  { make: 'Audi', model: 'Q5', years: '2018–2025', engine: '2.0L TFSI (EA888)', capacityQt: 6.3, viscosity: '0W-20', spec: 'VW 508 00/509 00' },
  { make: 'Audi', model: 'A4', years: '2017–2025', engine: '2.0L TFSI (EA888)', capacityQt: 6.3, viscosity: '0W-20', spec: 'VW 508 00/509 00' },
  // BMW / MERCEDES
  { make: 'BMW', model: '3 Series (330i)', years: '2019–2025', engine: '2.0L turbo (B46/B48)', capacityQt: 5.6, viscosity: '0W-30', spec: 'BMW LL-17 FE+' },
  { make: 'BMW', model: 'X3 (xDrive30i)', years: '2018–2025', engine: '2.0L turbo (B46/B48)', capacityQt: 5.6, viscosity: '0W-30', spec: 'BMW LL-17 FE+' },
  { make: 'BMW', model: 'M340i', years: '2020–2025', engine: '3.0L turbo I6 (B58)', capacityQt: 6.9, viscosity: '0W-30', spec: 'BMW LL-17 FE+' },
  { make: 'Mercedes-Benz', model: 'C300', years: '2015–2025', engine: '2.0L turbo (M274/M254)', capacityQt: 7.4, viscosity: '0W-20', spec: 'MB 229.71/229.72', note: 'Capacity varies by engine generation — verify.' },
  { make: 'Mercedes-Benz', model: 'GLC300', years: '2016–2025', engine: '2.0L turbo (M274/M254)', capacityQt: 7.4, viscosity: '0W-20', spec: 'MB 229.71/229.72' },
  // LEXUS
  { make: 'Lexus', model: 'RX 350', years: '2016–2025', engine: '3.5L V6 (2GR-FKS)', capacityQt: 5.8, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Lexus', model: 'ES 350', years: '2019–2025', engine: '3.5L V6 (2GR-FKS)', capacityQt: 5.7, viscosity: '0W-20', spec: 'API SP / ILSAC GF-6A' },
  { make: 'Lexus', model: 'NX 350', years: '2022–2025', engine: '2.4L turbo (T24A)', capacityQt: 4.9, viscosity: '0W-20', spec: 'API SP' },
]

export const MAKES = [...new Set(OIL_DB.map((o) => o.make))].sort()

export function modelsFor(make: string): string[] {
  return [...new Set(OIL_DB.filter((o) => o.make === make).map((o) => o.model))]
}

export function specsFor(make: string, model: string): OilSpec[] {
  return OIL_DB.filter((o) => o.make === make && o.model === model)
}

export function qtToL(qt: number): number {
  return qt * 0.946353
}

// common oil filter change interval guidance
export function intervalNote(viscosity: string, spec: string): string {
  if (spec.includes('VW 508') || spec.includes('LL-17') || spec.includes('MB 229'))
    return 'Longlife-rated oil — OEM intervals up to 10k mi/16k km, but many specialists recommend 5k–7.5k mi.'
  if (viscosity === '0W-16' || viscosity === '0W-20')
    return 'Typical OEM interval 5k–10k mi with full synthetic; follow the oil-life monitor if equipped.'
  return 'Typical interval 5k–7.5k mi with full synthetic.'
}
