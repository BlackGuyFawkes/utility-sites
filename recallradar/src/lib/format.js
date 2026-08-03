export function slugify(value){return String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)}
export function recallPath(recall){const id=encodeURIComponent(recall.id||recall.recallNumber||'unknown');const slug=slugify(recall.title||recall.primaryProduct||'consumer-product-recall');return `/recall/${id}/${slug||'record'}`}
export function brandPath(brand){const slug=typeof brand==='string'?slugify(brand):brand.slug;return `/brand/${encodeURIComponent(slug)}`}
export function formatDate(value){if(!value)return 'Not listed';const raw=String(value).slice(0,10);const d=new Date(`${raw}T00:00:00`);if(Number.isNaN(d.getTime()))return raw;return new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric'}).format(d)}
export function shortText(value,max=180){const text=String(value||'').replace(/\s+/g,' ').trim();return text.length>max?`${text.slice(0,max-1).trim()}…`:text}
export function listText(values,fallback='Not listed'){const clean=(values||[]).map(v=>String(v||'').trim()).filter(Boolean);return clean.length?clean.join(', '):fallback}
export function primaryProduct(recall){return recall?.products?.[0]?.name||recall?.title||'Consumer product recall'}
export function primaryModel(recall){return recall?.products?.map(p=>p.model).filter(Boolean).join(', ')||'Not listed'}
export function primaryUnits(recall){return recall?.products?.map(p=>p.units).filter(Boolean).join('; ')||'Not listed'}
export function compactNumber(value){if(value===null||value===undefined||Number.isNaN(Number(value)))return 'Not listed';return new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(Number(value))}
