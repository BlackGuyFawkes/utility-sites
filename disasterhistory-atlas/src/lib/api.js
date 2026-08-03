import { mockDisasters, previewProfile } from '../data/mock';

async function request(path) {
  const response = await fetch(path, { headers: { Accept: 'application/json' } });
  let payload = null;
  try { payload = await response.json(); } catch { payload = {}; }
  if (!response.ok) throw new Error(payload?.error || `Request failed with status ${response.status}.`);
  return payload;
}
function withPreview(promise, fallback) {
  return promise.catch(() => ({ ...fallback, source: 'preview', preview: true }));
}
export const api = {
  recent: (limit = 12) => withPreview(request(`/api/recent?limit=${limit}`), { total: mockDisasters.length, disasters: mockDisasters.slice(0, limit) }),
  search: (params = {}) => {
    const query = new URLSearchParams(); Object.entries(params).forEach(([key, value]) => value !== undefined && value !== null && value !== '' && query.set(key, value));
    return withPreview(request(`/api/search?${query}`), { total: mockDisasters.length, disasters: mockDisasters.filter((item) => !params.state || item.state === params.state).filter((item) => !params.type || item.incidentType === params.type).filter((item) => !params.q || `${item.disasterNumber} ${item.title} ${item.state} ${item.designatedArea}`.toLowerCase().includes(String(params.q).toLowerCase())) });
  },
  disaster: (number) => withPreview(request(`/api/disaster/${number}`), previewProfile(number)),
  state: (code, limit = 100) => withPreview(request(`/api/state/${code}?limit=${limit}`), { stateCode: code, totalRecords: mockDisasters.filter((item) => item.state === code).length, totalDisasters: mockDisasters.filter((item) => item.state === code).length, disasters: mockDisasters.filter((item) => item.state === code), hazards: [], preview: true }),
  county: (county, limit = 250) => withPreview(request(`/api/county/${county.stateCode}?area=${encodeURIComponent(county.apiArea)}&fips=${county.fips}&limit=${limit}`), { county, totalRecords: mockDisasters.filter((item) => item.state === county.stateCode).length, totalDisasters: mockDisasters.filter((item) => item.state === county.stateCode).length, disasters: mockDisasters.filter((item) => item.state === county.stateCode), flood: { totalClaims: 0, recordsAnalysed: 0, paidBuilding: 0, paidContents: 0, partial: false }, preview: true }),
  hazard: (name, limit = 250) => withPreview(request(`/api/hazard/${encodeURIComponent(name)}?limit=${limit}`), { incidentType: name, totalRecords: mockDisasters.filter((item) => item.incidentType === name).length, totalDisasters: mockDisasters.filter((item) => item.incidentType === name).length, disasters: mockDisasters.filter((item) => item.incidentType === name), states: [], preview: true }),
  year: (year, limit = 250) => withPreview(request(`/api/year/${year}?limit=${limit}`), { year, totalRecords: mockDisasters.filter((item) => String(item.declarationDate).startsWith(String(year))).length, totalDisasters: mockDisasters.filter((item) => String(item.declarationDate).startsWith(String(year))).length, disasters: mockDisasters.filter((item) => String(item.declarationDate).startsWith(String(year))), hazards: [], preview: true })
};
