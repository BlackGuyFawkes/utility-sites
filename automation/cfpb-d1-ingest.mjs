#!/usr/bin/env node

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!accountId || !token) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN.');
  process.exit(1);
}

const SITE_KEY = 'complaintsignal';
const DATABASE_NAME = 'consumer-content';
const API = 'https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/';
const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}`;
const cfHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const esc = (value='') => String(value ?? '').replace(/[&<>"']/g, (c)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const clean = (value='', max=5000) => String(value ?? '').replace(/\s+/g,' ').trim().slice(0,max);
const slugify = (value='') => clean(value,180).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
const summary = (value='', max=500) => { const text=clean(String(value ?? '').replace(/<[^>]*>/g,' '),max+1); return text.length>max?`${text.slice(0,max-1).trim()}…`:text; };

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

function complaintItem(c) {
  const complaintId=c.complaint_id;
  const product=c.product;
  const company=c.company;
  const issue=c.issue;
  const state=c.state;
  const submittedVia=c.submitted_via;
  const companyResponse=c.company_response;
  const timely=c.timely;
  const narrative=c.complaint_what_happened;
  const dateReceived=c.date_received;
  const sourceId=`complaint:${complaintId}`;
  const title=`${product||'Financial product'} complaint involving ${company||'an unnamed company'}`;
  const shortId=slugify(sourceId).slice(-36);
  const narrativeHtml=narrative?`<h2>Consumer narrative</h2><p>${esc(summary(narrative,5000))}</p>`:'';
  const rows=[
    ['Company',company||'Not reported'],['Product',product||'Not reported'],['Issue',issue||'Not reported'],['State',state||'Not reported'],['Submitted via',submittedVia||'Not reported'],['Company response',companyResponse||'Not reported'],['Timely response',timely||'Not reported']
  ];
  const table=`<div style="overflow:auto"><table><thead><tr><th>Detail</th><th>Value</th></tr></thead><tbody>${rows.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`;
  return {
    sourceId,
    slug:`${slugify(title)||'complaint'}-${shortId}`.slice(0,150),
    title:clean(title,500),
    summary:summary(issue||narrative||'Public CFPB complaint record.'),
    contentHtml:`${table}${narrativeHtml}<p>Complaint records are consumer-submitted reports and are not findings of wrongdoing.</p>`,
    imageUrl:null,
    category:'Consumer complaint',
    sourceName:'CFPB Consumer Complaint Database',
    sourceUrl:'https://www.consumerfinance.gov/data-research/consumer-complaints/',
    itemUrl:null,
    publishedAt:dateReceived||null,
    rawJson:JSON.stringify(c).slice(0,50000),
  };
}

async function fetchPage({dateMin, dateMax, offset=0, size=100, sort='created_date_desc'}) {
  const url=new URL(API);
  // IMPORTANT: do not set format=csv. Omitting format returns normal JSON search results.
  url.searchParams.set('size',String(Math.max(1,Math.min(100,size))));
  url.searchParams.set('frm',String(Math.max(0,offset)));
  url.searchParams.set('sort',sort);
  url.searchParams.set('no_aggs','true');
  url.searchParams.set('no_highlight','true');
  if (dateMin) url.searchParams.set('date_received_min',dateMin);
  if (dateMax) url.searchParams.set('date_received_max',dateMax);

  let last;
  for (let attempt=0; attempt<5; attempt+=1) {
    try {
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),30000);
      const response=await fetch(url,{headers:{Accept:'application/json','User-Agent':'UtilitySites-CFPB-Ingest/2.0'},signal:controller.signal});
      clearTimeout(timer);
      const text=await response.text();
      if (!response.ok) {
        last=new Error(`CFPB HTTP ${response.status}: ${text.slice(0,300)}`);
        if (![429,500,502,503,504].includes(response.status)) throw last;
      } else {
        let body;
        try { body=JSON.parse(text); }
        catch { throw new Error(`CFPB returned non-JSON data: ${text.slice(0,220)}`); }
        const rows=(body?.hits?.hits||[]).map((hit)=>hit?._source).filter(Boolean);
        const total=Number(body?.hits?.total?.value||0);
        return {rows,total};
      }
    } catch (error) {
      last=error;
    }
    await sleep(1500*(attempt+1));
  }
  throw last;
}

const CFPB_MAX_SAFE_FRM = 9900;

async function fetchPages({dateMin,dateMax,startOffset=0,maxRows=500,sort='created_date_desc'}) {
  const all=[];
  let offset=startOffset;
  let total=null;
  let hitOffsetLimit=false;

  while (all.length<maxRows) {
    // The live CFPB endpoint currently rejects frm values above 10,000.
    // Stop at 9,900 because each page contains up to 100 rows.
    if (offset > CFPB_MAX_SAFE_FRM) {
      hitOffsetLimit=true;
      break;
    }

    const {rows,total:pageTotal}=await fetchPage({dateMin,dateMax,offset,size:100,sort});
    total=pageTotal;
    all.push(...rows);
    offset+=rows.length;

    if (rows.length<100 || offset>=pageTotal) break;

    if (offset > CFPB_MAX_SAFE_FRM) {
      hitOffsetLimit=true;
      break;
    }

    await sleep(350);
  }

  return {
    rows:all.slice(0,maxRows),
    nextOffset:offset,
    total:Number(total||0),
    hitOffsetLimit
  };
}

async function upsert(databaseId, items, now) {
  const sql=`INSERT INTO content_items(source_key,source_id,slug,title,summary,content_html,image_url,category,source_name,source_url,item_url,published_at,first_seen_at,updated_at,raw_json,status)
    SELECT ?,json_extract(value,'$.sourceId'),json_extract(value,'$.slug'),json_extract(value,'$.title'),json_extract(value,'$.summary'),json_extract(value,'$.contentHtml'),json_extract(value,'$.imageUrl'),json_extract(value,'$.category'),json_extract(value,'$.sourceName'),json_extract(value,'$.sourceUrl'),json_extract(value,'$.itemUrl'),json_extract(value,'$.publishedAt'),?,?,json_extract(value,'$.rawJson'),'published'
    FROM json_each(?) WHERE true
    ON CONFLICT(source_key,source_id) DO UPDATE SET slug=excluded.slug,title=excluded.title,summary=excluded.summary,content_html=excluded.content_html,image_url=excluded.image_url,category=excluded.category,source_name=excluded.source_name,source_url=excluded.source_url,item_url=excluded.item_url,published_at=excluded.published_at,updated_at=excluded.updated_at,raw_json=excluded.raw_json,status='published'`;
  let written=0;
  for (let i=0;i<items.length;i+=75) {
    const chunk=items.slice(i,i+75);
    const result=await query(databaseId,sql,[SITE_KEY,now,now,JSON.stringify(chunk)]);
    written+=Number(result.meta?.changes||0);
  }
  return written;
}

function ymd(date) { return date.toISOString().slice(0,10); }
function addDays(date, days) { const d=new Date(date); d.setUTCDate(d.getUTCDate()+days); return d; }

async function getState(databaseId,key,fallback) {
  const result=await query(databaseId,`SELECT state_value FROM sync_state WHERE site_key=? AND state_key=?`,[SITE_KEY,key]);
  const raw=result.results?.[0]?.state_value;
  if (raw==null) return fallback;
  try { return JSON.parse(raw); } catch { return raw; }
}

async function setState(databaseId,key,value,now) {
  await query(databaseId,`INSERT INTO sync_state(site_key,state_key,state_value,updated_at) VALUES(?,?,?,?) ON CONFLICT(site_key,state_key) DO UPDATE SET state_value=excluded.state_value,updated_at=excluded.updated_at`,[SITE_KEY,key,JSON.stringify(value),now]);
}

const databaseId=await getDatabaseId();
const startedAt=new Date().toISOString();
const runResult=await query(databaseId,`INSERT INTO ingestion_runs(site_key,started_at,status) VALUES(?,?,'running') RETURNING id`,[SITE_KEY,startedAt]);
const runId=runResult.results?.[0]?.id;

try {
  const today=new Date();
  const tomorrow=addDays(today,1);
  const recentMin=ymd(addDays(today,-2));
  const recentMax=ymd(tomorrow); // date_received_max is exclusive, so use tomorrow.

  // Latest feed: always refresh the newest 500 complaints.
  const recent=await fetchPages({dateMin:recentMin,dateMax:recentMax,startOffset:0,maxRows:500,sort:'created_date_desc'});

  // Historical growth: continue from saved day+offset. Up to 2,000 older complaints each run.
  let backfillDate=await getState(databaseId,'github_backfill_date',ymd(addDays(today,-7)));
  let backfillOffset=Number(await getState(databaseId,'github_backfill_offset',0)||0);
  const backfillMax=ymd(addDays(new Date(`${backfillDate}T00:00:00Z`),1));
  await sleep(500);
  const historical=await fetchPages({dateMin:backfillDate,dateMax:backfillMax,startOffset:backfillOffset,maxRows:2000,sort:'created_date_asc'});

  const byId=new Map();
  for (const c of [...recent.rows,...historical.rows]) {
    if (c?.complaint_id!=null) byId.set(String(c.complaint_id),c);
  }
  const items=[...byId.values()].map(complaintItem);
  const now=new Date().toISOString();
  const written=await upsert(databaseId,items,now);

  const consumed=backfillOffset+historical.rows.length;

  // Move to the previous day when the current date is exhausted OR when
  // CFPB's live frm pagination ceiling is reached. This prevents scheduled
  // imports from failing forever once the saved offset grows too large.
  if (
    historical.hitOffsetLimit ||
    backfillOffset > CFPB_MAX_SAFE_FRM ||
    historical.rows.length<2000 ||
    consumed>=historical.total
  ) {
    const nextDate=ymd(addDays(new Date(`${backfillDate}T00:00:00Z`),-1));
    await setState(databaseId,'github_backfill_date',nextDate,now);
    await setState(databaseId,'github_backfill_offset',0,now);
  } else {
    await setState(databaseId,'github_backfill_offset',consumed,now);
  }

  if (runId) await query(databaseId,`UPDATE ingestion_runs SET finished_at=?,status='success',items_seen=?,items_written=?,error_message=NULL WHERE id=?`,[now,items.length,written,runId]);

  console.log(JSON.stringify({
    site:SITE_KEY,
    status:'success',
    seen:items.length,
    written,
    recent:{dateMin:recentMin,dateMax:recentMax,count:recent.rows.length,total:recent.total},
    backfill:{
      date:backfillDate,
      offset:backfillOffset,
      count:historical.rows.length,
      total:historical.total,
      hitOffsetLimit:Boolean(historical.hitOffsetLimit)
    }
  }));
} catch (error) {
  const now=new Date().toISOString();
  if (runId) await query(databaseId,`UPDATE ingestion_runs SET finished_at=?,status='failed',error_message=? WHERE id=?`,[now,String(error?.message||error).slice(0,1000),runId]).catch(()=>{});
  console.error(error);
  process.exit(1);
}
