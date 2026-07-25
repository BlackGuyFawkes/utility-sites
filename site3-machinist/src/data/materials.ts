export interface MachineMaterial {
  id: string
  name: string
  sfmHss: [number, number]
  sfmCarbide: [number, number]
  chipLoad: number
  note?: string
}

export const MACHINE_MATERIALS: MachineMaterial[] = [
  { id: 'aluminum', name: 'Aluminum (6061)', sfmHss: [250, 400], sfmCarbide: [800, 1500], chipLoad: 0.003, note: 'High SFM, watch chip welding — use coolant or air blast.' },
  { id: 'aluminum-cast', name: 'Aluminum (cast)', sfmHss: [200, 350], sfmCarbide: [600, 1200], chipLoad: 0.003 },
  { id: 'brass', name: 'Brass (free-machining)', sfmHss: [200, 350], sfmCarbide: [600, 1000], chipLoad: 0.0025 },
  { id: 'bronze', name: 'Bronze', sfmHss: [150, 250], sfmCarbide: [500, 800], chipLoad: 0.0025 },
  { id: 'copper', name: 'Copper', sfmHss: [100, 200], sfmCarbide: [400, 700], chipLoad: 0.002, note: 'Gummy — sharp tools, high rake.' },
  { id: 'mild-steel', name: 'Mild steel (1018, A36)', sfmHss: [80, 120], sfmCarbide: [300, 500], chipLoad: 0.002 },
  { id: 'alloy-steel', name: 'Alloy steel (4140 annealed)', sfmHss: [60, 90], sfmCarbide: [250, 400], chipLoad: 0.0018 },
  { id: 'tool-steel', name: 'Tool steel (A2/O1 annealed)', sfmHss: [50, 70], sfmCarbide: [200, 300], chipLoad: 0.0015 },
  { id: 'stainless-304', name: 'Stainless steel (304)', sfmHss: [40, 70], sfmCarbide: [200, 350], chipLoad: 0.0015, note: 'Work-hardens — keep feed up, never rub.' },
  { id: 'stainless-316', name: 'Stainless steel (316)', sfmHss: [35, 60], sfmCarbide: [180, 320], chipLoad: 0.0015, note: 'Work-hardens — keep feed up, never rub.' },
  { id: 'cast-iron', name: 'Cast iron (gray)', sfmHss: [60, 100], sfmCarbide: [250, 450], chipLoad: 0.002 },
  { id: 'titanium', name: 'Titanium (Ti-6Al-4V)', sfmHss: [25, 40], sfmCarbide: [100, 200], chipLoad: 0.0012, note: 'Low SFM, rigid setup, flood coolant.' },
  { id: 'inconel', name: 'Inconel 718', sfmHss: [10, 20], sfmCarbide: [60, 120], chipLoad: 0.001, note: 'Ceramics or rigid carbide only; never dwell.' },
  { id: 'plastic-abs', name: 'Plastic (ABS/acetal)', sfmHss: [300, 600], sfmCarbide: [800, 1500], chipLoad: 0.004 },
  { id: 'wood-mdf', name: 'Wood / MDF', sfmHss: [600, 900], sfmCarbide: [1000, 1800], chipLoad: 0.005 },
]

export const DRILL_SFM_FACTOR = 0.65
