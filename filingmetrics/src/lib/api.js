const API_BASE = '/api/sec';

async function request(params, signal) {
  const url = new URL(API_BASE, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error || `Request failed with status ${response.status}`);
  }
  return body;
}

async function localCompanies(signal) {
  const response = await fetch('/data/companies.json', { signal });
  if (!response.ok) throw new Error('Local company catalog unavailable.');
  return response.json();
}

function emptyMetrics() {
  return {
    revenue: [],
    'net-income': [],
    'operating-income': [],
    assets: [],
    liabilities: [],
    cash: [],
    'operating-cash-flow': [],
    'capital-expenditures': [],
    shares: [],
  };
}

export async function searchCompanies(query, signal) {
  try {
    return await request({ action: 'search', q: query }, signal);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    const needle = query.trim().toLowerCase();
    const companies = await localCompanies(signal);
    return {
      results: companies
        .filter((company) => `${company.name} ${company.ticker} ${company.cik}`.toLowerCase().includes(needle))
        .slice(0, 25),
      source: 'local-preview',
    };
  }
}

export async function getCompany(cik, signal) {
  try {
    return await request({ action: 'company', cik }, signal);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    const companies = await localCompanies(signal);
    const company = companies.find((item) => item.cik === String(cik).replace(/\D/g, '').padStart(10, '0'));
    if (!company) throw error;
    return {
      company: {
        ...company,
        sic: null,
        sicDescription: '',
        fiscalYearEnd: null,
        stateOfIncorporation: null,
      },
      metrics: emptyMetrics(),
      filings: [],
      source: 'preview',
      updatedAt: null,
    };
  }
}

export async function getFilings(cik, form = '', signal) {
  try {
    return await request({ action: 'filings', cik, form }, signal);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return { filings: [], source: 'preview' };
  }
}
