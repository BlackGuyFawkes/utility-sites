import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, HAZARDS, REMEDIES, STARTER_BRANDS } from '../src/data/directories.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');const endpoint=process.env.CPSC_API_BASE||'https://www.saferproducts.gov/RestWebServices/Recall';
const startYear=Number(process.env.CATALOG_YEAR_START||new Date().getUTCFullYear()-2);const endYear=Number(process.env.CATALOG_YEAR_END||new Date().getUTCFullYear());
const excluded=['firearm','handgun','rifle','shotgun','ammunition','crossbow','switchblade','machete','sword','knife','cannabis','marijuana','vape','cigarette','liquor','beer','wine','adult novelty','sex toy','condom'];
function slugify(v){return String(v||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)}
function names(list){return (Array.isArray(list)?list:[]).map(x=>String(x?.Name||'').trim()).filter(Boolean)}
function allowed(r){const text=[r.Title,r.Description,...(r.Products||[]).map(p=>`${p.Name||''} ${p.Description||''} ${p.Model||''}`)].join(' ').toLowerCase();return !excluded.some(t=>text.includes(t))}
const recallMap=new Map();const brandMap=new Map(STARTER_BRANDS.map(b=>[b.slug,b]));
for(let year=startYear;year<=endYear;year++)for(let month=1;month<=12;month++){
  const start=`${year}-${String(month).padStart(2,'0')}-01`;const endDate=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);const url=new URL(endpoint);url.searchParams.set('format','json');url.searchParams.set('RecallDateStart',start);url.searchParams.set('RecallDateEnd',endDate);
  const res=await fetch(url,{headers:{Accept:'application/json','User-Agent':'RecallRadar-Catalog/1.0'}});if(!res.ok){console.warn(`Skipping ${start}: HTTP ${res.status}`);continue}const rows=await res.json();for(const r of Array.isArray(rows)?rows:[]){if(!allowed(r))continue;const id=String(r.RecallID||'');if(!id)continue;recallMap.set(id,{id,recallNumber:String(r.RecallNumber||''),date:String(r.RecallDate||'').slice(0,10),title:String(r.Title||'Consumer product recall').trim()});for(const name of [...names(r.Manufacturers),...names(r.Importers),...names(r.Distributors)]){const clean=name.replace(/,?\s+(of|dba)\s+.*$/i,'').trim();const slug=slugify(clean);if(slug&&clean.length>=2&&clean.length<=100)brandMap.set(slug,{slug,name:clean})}}
  console.log(`${start}: ${Array.isArray(rows)?rows.length:0} records`);
}
const old=JSON.parse(await readFile(resolve(root,'public/data/catalog.json'),'utf8')).recalls||[];for(const r of old)if(r.id&&!recallMap.has(r.id))recallMap.set(r.id,r);
const catalog={generatedAt:new Date().toISOString(),recalls:[...recallMap.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))),brands:[...brandMap.values()].sort((a,b)=>a.name.localeCompare(b.name)),categories:CATEGORIES,hazards:HAZARDS,remedies:REMEDIES};await writeFile(resolve(root,'public/data/catalog.json'),JSON.stringify(catalog,null,2)+'\n');console.log(`Wrote ${catalog.recalls.length} recalls and ${catalog.brands.length} brands.`);
