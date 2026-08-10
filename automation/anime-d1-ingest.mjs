#!/usr/bin/env node

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!accountId || !token) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN.');
  process.exit(1);
}

const DATABASE_NAME = 'anime-content';
const JIKAN = 'https://api.jikan.moe/v4';
const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}`;
const cfHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clean = (value='', max=5000) => String(value ?? '').replace(/\s+/g,' ').trim().slice(0,max);
const stripHtml = (value='') => String(value ?? '').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const summary = (value='', max=500) => { const text=stripHtml(value); return text.length>max?`${text.slice(0,max-1).trim()}…`:text; };
const slugify = (value='') => clean(value,180).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
const esc = (value='') => String(value ?? '').replace(/[&<>"']/g,(c)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const number = (value) => Number.isFinite(Number(value)) ? Number(value).toLocaleString('en-US') : 'Not reported';
const listHtml = (items=[]) => `<ul>${items.filter(Boolean).map((x)=>`<li>${esc(x)}</li>`).join('')}</ul>`;
const tableHtml = (rows=[]) => `<div style="overflow:auto"><table><thead><tr><th>Detail</th><th>Value</th></tr></thead><tbody>${rows.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`;

async function cfApi(path, options={}) {
  const response = await fetch(`${base}${path}`, { ...options, headers: { ...cfHeaders, ...(options.headers||{}) } });
  const body = await response.json().catch(()=>({}));
  if (!response.ok || body.success === false) throw new Error(`${options.method||'GET'} ${path} failed: ${JSON.stringify(body.errors||body)}`);
  return body;
}

async function query(databaseId, sql, params=[]) {
  const body = await cfApi(`/d1/database/${databaseId}/query`, { method:'POST', body:JSON.stringify({sql,params}) });
  return body.result?.[0] || {};
}

async function getDatabaseId() {
  let page=1;
  while (true) {
    const body=await cfApi(`/d1/database?page=${page}&per_page=100`);
    const found=(body.result||[]).find((db)=>db.name===DATABASE_NAME);
    if (found?.uuid) return found.uuid;
    if (page>=Number(body.result_info?.total_pages||1)) break;
    page+=1;
  }
  throw new Error(`D1 database ${DATABASE_NAME} was not found.`);
}

async function fetchJson(url) {
  let last;
  for (let attempt=0; attempt<6; attempt+=1) {
    try {
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),45000);
      const response=await fetch(url,{headers:{Accept:'application/json','User-Agent':'UtilitySites-Jikan-Ingest/2.0'},signal:controller.signal});
      clearTimeout(timer);
      const text=await response.text();
      if (response.ok) {
        const body=JSON.parse(text);
        if (Array.isArray(body?.data) && body.data.length) return body.data;
        last=new Error(`Jikan returned no records: ${url}`);
      } else {
        last=new Error(`Jikan HTTP ${response.status}: ${text.slice(0,220)}`);
        if (![429,500,502,503,504].includes(response.status)) throw last;
      }
    } catch (error) { last=error; }
    await sleep(1800*(attempt+1));
  }
  throw last;
}

async function fetchJikan(kind,page) {
  const primary = {
    anime: `${JIKAN}/top/anime?sfw=true&page=${page}&limit=25`,
    manga: `${JIKAN}/top/manga?page=${page}&limit=25`,
    character: `${JIKAN}/top/characters?page=${page}&limit=25`,
  }[kind];
  const fallback = {
    anime: `${JIKAN}/anime?sfw=true&order_by=popularity&sort=asc&page=${page}&limit=25`,
    manga: `${JIKAN}/manga?order_by=popularity&sort=asc&page=${page}&limit=25`,
    character: `${JIKAN}/characters?order_by=favorites&sort=desc&page=${page}&limit=25`,
  }[kind];
  try { return await fetchJson(primary); }
  catch (error) {
    console.warn(`Primary Jikan ${kind} endpoint failed; trying fallback: ${error.message}`);
    await sleep(1500);
    return fetchJson(fallback);
  }
}

function makeItem(item, kind) {
  const title=item.title_english||item.title||item.name;
  if (!title || !item.mal_id) return null;
  const sourceId=`${kind}:${item.mal_id}`;
  const shortId=slugify(sourceId).slice(-36);
  const image=item.images?.jpg?.large_image_url||item.images?.jpg?.image_url||null;
  const facts=kind==='character'
    ? [['Favorites',number(item.favorites)],['Japanese name',item.name_kanji||'Not reported']]
    : [['Score',item.score??'Not rated'],['Status',item.status||'Unknown'],['Episodes/chapters',item.episodes??item.chapters??'Unknown'],['Rank',item.rank?`#${item.rank}`:'Not ranked']];
  const text=item.synopsis||item.about||`${title} profile from Jikan.`;
  return {
    sourceId,
    slug:`${slugify(title)||kind}-${shortId}`.slice(0,150),
    title:clean(title,500),
    summary:summary(text),
    contentHtml:`<p>${esc(summary(text,1800))}</p>${tableHtml(facts)}${listHtml((item.genres||[]).map((x)=>x.name))}`,
    imageUrl:image,
    category:kind==='character'?'Character profile':kind==='manga'?'Manga profile':'Anime profile',
    sourceName:'Jikan API',
    sourceUrl:'https://jikan.moe/',
    itemUrl:item.url||null,
    publishedAt:item.aired?.from||item.published?.from||null,
    rawJson:JSON.stringify(item).slice(0,50000),
  };
}

async function getState(databaseId,siteKey,key,fallback) {
  const result=await query(databaseId,`SELECT state_value FROM sync_state WHERE site_key=? AND state_key=?`,[siteKey,key]);
  const raw=result.results?.[0]?.state_value;
  if (raw==null) return fallback;
  try { return JSON.parse(raw); } catch { return raw; }
}
async function setState(databaseId,siteKey,key,value,now) {
  await query(databaseId,`INSERT INTO sync_state(site_key,state_key,state_value,updated_at) VALUES(?,?,?,?) ON CONFLICT(site_key,state_key) DO UPDATE SET state_value=excluded.state_value,updated_at=excluded.updated_at`,[siteKey,key,JSON.stringify(value),now]);
}

async function upsert(databaseId,siteKey,items,now) {
  const sql=`INSERT INTO content_items(source_key,source_id,slug,title,summary,content_html,image_url,category,source_name,source_url,item_url,published_at,first_seen_at,updated_at,raw_json,status)
    SELECT ?,json_extract(value,'$.sourceId'),json_extract(value,'$.slug'),json_extract(value,'$.title'),json_extract(value,'$.summary'),json_extract(value,'$.contentHtml'),json_extract(value,'$.imageUrl'),json_extract(value,'$.category'),json_extract(value,'$.sourceName'),json_extract(value,'$.sourceUrl'),json_extract(value,'$.itemUrl'),json_extract(value,'$.publishedAt'),?,?,json_extract(value,'$.rawJson'),'published'
    FROM json_each(?) WHERE true
    ON CONFLICT(source_key,source_id) DO UPDATE SET slug=excluded.slug,title=excluded.title,summary=excluded.summary,content_html=excluded.content_html,image_url=excluded.image_url,category=excluded.category,source_name=excluded.source_name,source_url=excluded.source_url,item_url=excluded.item_url,published_at=excluded.published_at,updated_at=excluded.updated_at,raw_json=excluded.raw_json,status='published'`;
  let written=0;
  for (let i=0;i<items.length;i+=50) {
    const chunk=items.slice(i,i+50);
    const result=await query(databaseId,sql,[siteKey,now,now,JSON.stringify(chunk)]);
    written+=Number(result.meta?.changes||0);
  }
  return written;
}

async function runSite(databaseId,siteKey,kinds) {
  const startedAt=new Date().toISOString();
  const run=await query(databaseId,`INSERT INTO ingestion_runs(site_key,started_at,status) VALUES(?,?,'running') RETURNING id`,[siteKey,startedAt]);
  const runId=run.results?.[0]?.id;
  try {
    const page=Number(await getState(databaseId,siteKey,'github_page',1))||1;
    const items=[];
    for (const kind of kinds) {
      const rows=await fetchJikan(kind,page);
      items.push(...rows.map((x)=>makeItem(x,kind)).filter(Boolean));
      await sleep(1300); // stay comfortably below Jikan's 3 requests/sec limit
    }
    if (!items.length) throw new Error(`Jikan returned no usable records for page ${page}.`);
    const now=new Date().toISOString();
    const written=await upsert(databaseId,siteKey,items,now);
    const nextPage=page>=40?1:page+1;
    await setState(databaseId,siteKey,'github_page',nextPage,now);
    if (runId) await query(databaseId,`UPDATE ingestion_runs SET finished_at=?,status='success',items_seen=?,items_written=?,error_message=NULL WHERE id=?`,[now,items.length,written,runId]);
    return {site:siteKey,status:'success',page,seen:items.length,written,nextPage};
  } catch (error) {
    const now=new Date().toISOString();
    if (runId) await query(databaseId,`UPDATE ingestion_runs SET finished_at=?,status='failed',error_message=? WHERE id=?`,[now,String(error?.message||error).slice(0,1000),runId]).catch(()=>{});
    return {site:siteKey,status:'failed',error:String(error?.message||error)};
  }
}

const databaseId=await getDatabaseId();
const results=[];
results.push(await runSite(databaseId,'anime-universe',['anime','character']));
await sleep(1800);
results.push(await runSite(databaseId,'animeindex',['anime','manga','character']));
console.log(JSON.stringify({results},null,2));
if (results.some((r)=>r.status!=='success')) process.exit(1);
