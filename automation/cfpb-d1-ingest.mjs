#!/usr/bin/env node

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!accountId || !token) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN.');
  process.exit(1);
}

const SITE_KEY = 'complaintsignal';
const DATABASE_NAME = 'consumer-content';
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

function parseCsv(text) {
  const rows=[];
  let row=[];
  let field='';
  let quoted=false;
  for (let i=0;i<text.length;i+=1) {
    const c=text[i];
    if (quoted) {
      if (c==='"') {
        if (text[i+1]==='"') { field+='"'; i+=1; }
        else quoted=false;
      } else field+=c;
    } else if (c==='"') quoted=true;
    else if (c===',') { row.push(field); field=''; }
    else if (c==='\n') { row.push(field.replace(/\r$/,'')); rows.push(row); row=[]; field=''; }
    else field+=c;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/,'')); rows.push(row); }
  if (!rows.length) return [];
  const headers=rows.shift().map((h)=>h.replace(/^\uFEFF/,'').trim());
  return rows.filter((r)=>r.some((v)=>String(v).trim())).map((r)=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])));
}

function pick(row, ...names) {
  for (const name of names) {
    if (row[name] !== undefined && row[name] !== '') return row[name];
  }
  return '';
}

async function fetchComplaints(dateMin, dateMax, size=10000) {
  const url=new URL('https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/');
  url.searchParams.set('format','csv');
  url.searchParams.set('size',String(size));
  url.searchParams.set('sort','created_date_desc');
  url.searchParams.set('no_aggs','true');
  url.searchParams.set('date_received_min',dateMin);
  url.searchParams.set('date_received_max',dateMax);
  let last;
  for (let attempt=0; attempt<4; attempt+=1) {
    try {
      const response=await fetch(url,{headers:{Accept:'text/csv,*/*;q=0.8','User-Agent':'UtilitySites-CFPB-Ingest/1.1'}});
      const text=await response.text();
      if (response.ok) return parseCsv(text);
      last=new Error(`CFPB HTTP ${response.status}: ${text.slice(0,220)}`);
      if (![429,500,502,503,504].includes(response.status)) throw last;
    } catch (error) { last=error; }
    await sleep(1500*(attempt+1));
  }
  throw last;
}

function complaintItem(c) {
  const complaintId=pick(c,'Complaint ID','complaint_id','Complaint id');
  const product=pick(c,'Product','product');
  const company=pick(c,'Company','company');
  const issue=pick(c,'Issue','issue');
  const state=pick(c,'State','state');
  const submittedVia=pick(c,'Submitted via','submitted_via');
  const companyResponse=pick(c,'Company response to consumer','company_response','Company response');
  const timely=pick(c,'Timely response?','timely','Timely response');
  const narrative=pick(c,'Consumer complaint narrative','complaint_what_happened','Complaint narrative');
  const dateReceived=pick(c,'Date received','date_received');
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

const databaseId=await getDatabaseId();
const startedAt=new Date().toISOString();
const runResult=await query(databaseId,`INSERT INTO ingestion_runs(site_key,started_at,status) VALUES(?,?,'running') RETURNING id`,[SITE_KEY,startedAt]);
const runId=runResult.results?.[0]?.id;

try {
  const today=new Date();
  const recentMin=ymd(addDays(today,-2));
  const recentMax=ymd(today);

  const stateResult=await query(databaseId,`SELECT state_value FROM sync_state WHERE site_key=? AND state_key='github_backfill_date'`,[SITE_KEY]);
  let backfillDate=ymd(addDays(today,-30));
  const rawState=stateResult.results?.[0]?.state_value;
  if (rawState) {
    try { backfillDate=String(JSON.parse(rawState)||backfillDate); } catch { backfillDate=String(rawState||backfillDate); }
  }

  const recent=await fetchComplaints(recentMin,recentMax,10000);
  await sleep(1000);
  const historical=await fetchComplaints(backfillDate,backfillDate,10000);

  const byId=new Map();
  for (const c of [...recent,...historical]) {
    const id=pick(c,'Complaint ID','complaint_id','Complaint id');
    if (id) byId.set(String(id),c);
  }
  const items=[...byId.values()].map(complaintItem);
  const now=new Date().toISOString();
  const written=await upsert(databaseId,items,now);
  const nextBackfillDate=ymd(addDays(new Date(`${backfillDate}T00:00:00Z`),-1));
  await query(databaseId,`INSERT INTO sync_state(site_key,state_key,state_value,updated_at) VALUES(?,?,?,?) ON CONFLICT(site_key,state_key) DO UPDATE SET state_value=excluded.state_value,updated_at=excluded.updated_at`,[SITE_KEY,'github_backfill_date',JSON.stringify(nextBackfillDate),now]);
  if (runId) await query(databaseId,`UPDATE ingestion_runs SET finished_at=?,status='success',items_seen=?,items_written=?,error_message=NULL WHERE id=?`,[now,items.length,written,runId]);
  console.log(JSON.stringify({site:SITE_KEY,status:'success',seen:items.length,written,recent:{dateMin:recentMin,dateMax:recentMax,count:recent.length},backfill:{date:backfillDate,count:historical.length,nextDate:nextBackfillDate}}));
} catch (error) {
  const now=new Date().toISOString();
  if (runId) await query(databaseId,`UPDATE ingestion_runs SET finished_at=?,status='failed',error_message=? WHERE id=?`,[now,String(error?.message||error).slice(0,1000),runId]).catch(()=>{});
  console.error(error);
  process.exit(1);
}
