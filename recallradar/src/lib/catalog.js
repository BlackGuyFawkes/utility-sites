let promise;
export async function loadCatalog(){if(!promise)promise=fetch('/data/catalog.json').then(r=>r.ok?r.json():Promise.reject(new Error('Catalog unavailable'))).catch(()=>({generatedAt:null,recalls:[],brands:[],categories:[],hazards:[],remedies:[]}));return promise}
