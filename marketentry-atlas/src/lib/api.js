const API_BASE = '/api/census';

async function request(params, signal) {
  const url = new URL(API_BASE, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || `Request failed with status ${response.status}`);
    error.code = body.code || 'UPSTREAM_ERROR';
    throw error;
  }
  return body;
}

function seededNumber(seed, min, max) {
  let hash = 2166136261;
  for (const char of String(seed)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const unit = (hash >>> 0) / 4294967295;
  return Math.round(min + unit * (max - min));
}

export function previewProfile(market) {
  const seed = `${market.type}-${market.stateFips}-${market.geoCode}`;
  const population = seededNumber(`${seed}-population`, market.type === 'place' ? 120000 : 350000, market.type === 'place' ? 2400000 : 5200000);
  return {
    preview: true,
    source: 'Synthetic interface-demo data',
    year: 2024,
    market: { name: `${market.officialName}, ${market.stateName}`, state: market.stateFips, code: market.geoCode, type: market.type },
    metrics: {
      population,
      medianAge: seededNumber(`${seed}-age`, 31, 44),
      medianHouseholdIncome: seededNumber(`${seed}-income`, 48000, 115000),
      perCapitaIncome: seededNumber(`${seed}-pci`, 26000, 72000),
      bachelorsOrHigher: seededNumber(`${seed}-edu`, 20, 62),
      laborForceParticipation: seededNumber(`${seed}-lfp`, 55, 72),
      unemployment: seededNumber(`${seed}-unemp`, 3, 10),
      homeownership: seededNumber(`${seed}-own`, 38, 76),
      medianGrossRent: seededNumber(`${seed}-rent`, 850, 2600),
      populationChange: seededNumber(`${seed}-growth`, -5, 18),
    },
  };
}

export function previewIndustry(market, industry) {
  const seed = `${market.stateFips}-${market.geoCode}-${industry.naics}`;
  const establishments = seededNumber(`${seed}-est`, 35, 3500);
  const employees = establishments * seededNumber(`${seed}-avgemp`, 4, 28);
  const payrollPerEmployee = seededNumber(`${seed}-ppe`, 34000, 145000);
  return {
    preview: true,
    source: 'Synthetic interface-demo data',
    year: 2023,
    name: `${industry.label} in ${market.name}, ${market.stateAbbr}`,
    naics: industry.naics,
    label: industry.label,
    establishments,
    employees,
    annualPayroll: employees * payrollPerEmployee,
    state: {
      establishments: Math.max(establishments + 1, establishments * seededNumber(`${seed}-state-mult`, 4, 25)),
      employees: Math.max(employees + 1, employees * seededNumber(`${seed}-state-emp`, 4, 25)),
      annualPayroll: Math.max(employees * payrollPerEmployee + 1, employees * payrollPerEmployee * seededNumber(`${seed}-state-pay`, 4, 25)),
    },
  };
}

export async function fetchProfile(market, signal) {
  try {
    return await request({ action: 'profile', type: market.type, state: market.stateFips, geo: market.geoCode }, signal);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return { ...previewProfile(market), fallbackReason: error.message };
  }
}

export async function fetchIndustry(market, industry, signal) {
  if (market.type !== 'county') return { ...previewIndustry(market, industry), unsupportedGeography: true, fallbackReason: 'County Business Patterns is not published at incorporated-place geography.' };
  try {
    return await request({ action: 'industry', state: market.stateFips, geo: market.geoCode, naics: industry.naics }, signal);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return { ...previewIndustry(market, industry), fallbackReason: error.message };
  }
}

export async function fetchTopIndustries(market, industries, signal) {
  if (market.type !== 'county') {
    return {
      preview: true,
      items: industries.slice(0, 8).map((industry) => ({ ...previewIndustry(market, industry), industry })),
      unsupportedGeography: true,
    };
  }
  try {
    return await request({ action: 'top-industries', state: market.stateFips, geo: market.geoCode, naics: industries.slice(0, 12).map((item) => item.naics).join(',') }, signal);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return {
      preview: true,
      fallbackReason: error.message,
      items: industries.slice(0, 8).map((industry) => ({ ...previewIndustry(market, industry), industry })),
    };
  }
}
