const DEFAULT_ERROR = 'Live FDIC data could not be loaded. Please try again shortly.';
async function request(path, params = {}) {
  const url = new URL(`/api/${path.replace(/^\//, '')}`, window.location.origin);
  Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value); });
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 14000);
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || DEFAULT_ERROR);
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The FDIC data request timed out. Please retry.');
    throw new Error(error.message || DEFAULT_ERROR);
  } finally { clearTimeout(timeout); }
}
export const api = {
  health: () => request('health'),
  searchBanks: (params) => request('search', params),
  bank: (cert) => request(`bank/${encodeURIComponent(cert)}`),
  state: (code, params = {}) => request(`state/${encodeURIComponent(code)}`, params),
  city: (state, city, params = {}) => request(`city/${encodeURIComponent(state)}/${encodeURIComponent(city)}`, params),
  failures: (params = {}) => request('failures', params),
  failureYear: (year, params = {}) => request(`failures/${encodeURIComponent(year)}`, params)
};
