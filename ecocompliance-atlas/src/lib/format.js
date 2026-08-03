export function formatNumber(value){const n=Number(value);return Number.isFinite(n)?n.toLocaleString():'Not reported'}
export function formatMoney(value){const n=Number(value);return Number.isFinite(n)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n):'Not reported'}
export function formatDate(value){if(!value)return'Not reported';const date=new Date(String(value).length===10?`${value}T00:00:00`:value);return Number.isNaN(date.getTime())?String(value):date.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}
export function slugify(value){return String(value||'facility').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)}
export function titleCase(value){return String(value||'').replace(/-/g,' ').replace(/\w/g,c=>c.toUpperCase())}
