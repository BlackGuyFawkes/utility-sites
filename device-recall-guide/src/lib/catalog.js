let catalogPromise;

export async function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch('/data/catalog.json')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Catalog unavailable')))
      .catch(() => ({ generatedAt: null, recalls: [], manufacturers: [], productCodes: [] }));
  }
  return catalogPromise;
}
