const json = async (response) => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
};

export async function searchColleges({ query = '', state = '', page = 0, perPage = 12, signal } = {}) {
  const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (query.trim()) params.set('q', query.trim());
  if (state.trim()) params.set('state', state.trim().toUpperCase());
  return json(await fetch(`/api/colleges?${params}`, { signal, headers: { Accept: 'application/json' } }));
}

export async function getCollege(id, { signal } = {}) {
  return json(await fetch(`/api/college/${encodeURIComponent(id)}`, { signal, headers: { Accept: 'application/json' } }));
}
