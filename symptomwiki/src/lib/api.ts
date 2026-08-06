// OpenFDA API client — US government public data. API key raises limits to 120k req/day.
const FDA = 'https://api.fda.gov';
const KEY = '';

function apiKeyParam() {
  return KEY ? `api_key=${encodeURIComponent(KEY)}&` : '';
}

async function getJSON(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`API error ${res.status}`);
  }
  return res.json();
}

export interface DrugLabel {
  openfda: {
    brand_name?: string[];
    generic_name?: string[];
    manufacturer_name?: string[];
    substance_name?: string[];
    pharm_class_epc?: string[];
    route?: string[];
  };
  indications_and_usage?: string[];
  warnings?: string[];
  adverse_reactions?: string[];
  drug_interactions?: string[];
  dosage_and_administration?: string[];
  pregnancy?: string[];
  boxed_warning?: string[];
}

export interface CountResult {
  term: string;
  count: number;
}

export interface DrugSummary {
  brand: string;
  generic?: string;
  manufacturer?: string;
  route?: string;
  pharmClass?: string;
  slug: string;
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80);
}

export async function searchDrugLabels(query: string, limit = 20): Promise<DrugSummary[]> {
  const q = encodeURIComponent(query);
  const data = await getJSON(
    `${FDA}/drug/label.json?${apiKeyParam()}search=(openfda.brand_name:"${q}"+openfda.generic_name:"${q}")&limit=${limit}`
  );
  if (!data?.results) return [];
  return data.results.map((r: DrugLabel) => ({
    brand: r.openfda.brand_name?.[0] ?? r.openfda.generic_name?.[0] ?? 'Unknown',
    generic: r.openfda.generic_name?.[0],
    manufacturer: r.openfda.manufacturer_name?.[0],
    route: r.openfda.route?.[0],
    pharmClass: r.openfda.pharm_class_epc?.[0],
    slug: slugify(r.openfda.brand_name?.[0] ?? r.openfda.generic_name?.[0] ?? 'unknown'),
  }));
}

export async function getDrugLabel(brand: string): Promise<DrugLabel | null> {
  const name = brand.replace(/-/g, ' ');
  const q = encodeURIComponent(`"${name}"`);
  let data = await getJSON(`${FDA}/drug/label.json?${apiKeyParam()}search=openfda.brand_name:${q}&limit=1`);
  if (!data?.results?.length) {
    data = await getJSON(`${FDA}/drug/label.json?${apiKeyParam()}search=openfda.generic_name:${q}&limit=1`);
  }
  return data?.results?.[0] ?? null;
}

// FAERS: most-reported side effects for a drug
export async function getDrugSideEffects(brand: string, limit = 25): Promise<{ total: number; effects: CountResult[] }> {
  const name = encodeURIComponent(brand.replace(/-/g, ' ').toUpperCase());
  const data = await getJSON(
    `${FDA}/drug/event.json?${apiKeyParam()}search=patient.drug.medicinalproduct:"${name}"&count=patient.reaction.reactionmeddrapt.exact`
  );
  const effects: CountResult[] = (data?.results ?? []).slice(0, limit);
  const total = effects.reduce((s, e) => s + e.count, 0);
  return { total, effects };
}

// FAERS: drugs most reported with a given side effect
export async function getDrugsForSymptom(symptom: string, limit = 25): Promise<{ total: number; drugs: CountResult[] }> {
  const s = encodeURIComponent(symptom.replace(/-/g, ' ').toUpperCase());
  const data = await getJSON(
    `${FDA}/drug/event.json?${apiKeyParam()}search=patient.reaction.reactionmeddrapt:"${s}"&count=patient.drug.medicinalproduct.exact`
  );
  const drugs: CountResult[] = (data?.results ?? []).slice(0, limit);
  const total = drugs.reduce((s, d) => s + d.count, 0);
  return { total, drugs };
}

// Reports per year for a drug
export async function getDrugReportsByYear(brand: string): Promise<CountResult[]> {
  const name = encodeURIComponent(brand.replace(/-/g, ' ').toUpperCase());
  const data = await getJSON(
    `${FDA}/drug/event.json?${apiKeyParam()}search=patient.drug.medicinalproduct:"${name}"&count=receivedate`
  );
  const byYear = new Map<string, number>();
  for (const r of (data?.results ?? []) as { term: string; count: number }[]) {
    const y = r.term.slice(0, 4);
    byYear.set(y, (byYear.get(y) ?? 0) + r.count);
  }
  return Array.from(byYear.entries()).map(([term, count]) => ({ term, count })).sort((a, b) => a.term.localeCompare(b.term));
}

// Recalls (enforcement reports)
export interface Recall {
  recalling_firm: string;
  product_description: string;
  reason_for_recall: string;
  recall_initiation_date: string;
  classification: 'Class I' | 'Class II' | 'Class III';
  status: string;
}

export async function getRecentRecalls(limit = 30): Promise<Recall[]> {
  const data = await getJSON(`${FDA}/drug/enforcement.json?${apiKeyParam()}limit=${limit}&sort=recall_initiation_date:desc`);
  return data?.results ?? [];
}

export async function searchRecalls(query: string, limit = 30): Promise<Recall[]> {
  const q = encodeURIComponent(query.replace(/-/g, ' '));
  const data = await getJSON(
    `${FDA}/drug/enforcement.json?${apiKeyParam()}search=product_description:"${q}"&limit=${limit}&sort=recall_initiation_date:desc`
  );
  return data?.results ?? [];
}

export const COMMON_SYMPTOMS = [
  'nausea', 'headache', 'dizziness', 'fatigue', 'diarrhoea', 'insomnia', 'rash',
  'anxiety', 'weight-increased', 'vomiting', 'depression', 'pain', 'alopecia',
  'constipation', 'dry-mouth', 'hypertension', 'tinnitus', 'blurred-vision',
];

export const POPULAR_DRUGS = [
  'lisinopril', 'metformin', 'atorvastatin', 'amlodipine', 'omeprazole', 'levothyroxine',
  'sertraline', 'ibuprofen', 'acetaminophen', 'gabapentin', 'metoprolol', 'prednisone',
];
