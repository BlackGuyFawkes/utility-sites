const request = async (path, options = {}) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(path, { ...options, signal: controller.signal, headers: { Accept:'application/json', ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  } finally { clearTimeout(timeout); }
};
export const getHealth = () => request('/api/health');
export const suggestCompanies = (text) => request(`/api/suggest/companies?text=${encodeURIComponent(text)}`);
export const getCompanyProfile = (name) => request(`/api/company/${encodeURIComponent(name)}`);
export const getProductProfile = (name) => request(`/api/product/${encodeURIComponent(name)}`);
export const getIssueProfile = (name) => request(`/api/issue/${encodeURIComponent(name)}`);
export const getStateProfile = (code) => request(`/api/state/${encodeURIComponent(code)}`);
export const searchComplaints = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key,value])=>{ if(value !== '' && value !== null && value !== undefined) query.set(key,value); });
  return request(`/api/search?${query}`);
};
