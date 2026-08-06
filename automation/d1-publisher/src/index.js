import { adapters } from './adapters.js';


const SITES = [
 ['anime-universe','ANIME_CONTENT_DB'],['animeindex','ANIME_CONTENT_DB'],['book-atlas','REFERENCE_CONTENT_DB'],['cryptopulse','LIVE_SNAPSHOTS_DB'],['food-atlas','REFERENCE_CONTENT_DB'],['pet-breed-atlas','REFERENCE_CONTENT_DB'],['symptomwiki','HEALTH_CONTENT_DB'],['weatheratlas','LIVE_SNAPSHOTS_DB'],['bankscope','FINANCE_CONTENT_DB'],['collegevalue-atlas','FINANCE_CONTENT_DB'],['complaintsignal','CONSUMER_CONTENT_DB'],['disasterhistory-atlas','GOVERNMENT_CONTENT_DB'],['ecocompliance-atlas','GOVERNMENT_CONTENT_DB'],['filingmetrics','FINANCE_CONTENT_DB'],['marketentry-atlas','MARKET_CONTENT_DB'],['recallradar','CONSUMER_CONTENT_DB'],
];

const CRON_GROUPS = {
  '7 */8 * * *': ['anime-universe','book-atlas','food-atlas','pet-breed-atlas'],
  '17 */8 * * *': ['animeindex','cryptopulse','symptomwiki','weatheratlas'],
  '27 */8 * * *': ['bankscope','collegevalue-atlas','filingmetrics','marketentry-atlas'],
  '37 */8 * * *': ['complaintsignal','disasterhistory-atlas','ecocompliance-atlas','recallradar'],
};

async function upsert(db, siteKey, items, now) {
  const cleanItems = items.filter(Boolean).reverse();
  const chunks = [];
  let current = [];
  let bytes = 2;
  for (const item of cleanItems) {
    const encoded = JSON.stringify(item);
    if (current.length && (current.length >= 100 || bytes + encoded.length > 1_400_000)) {
      chunks.push(current);
      current = [];
      bytes = 2;
    }
    current.push(item);
    bytes += encoded.length + 1;
  }
  if (current.length) chunks.push(current);

  let written = 0;
  const sql = `INSERT INTO content_items(source_key,source_id,slug,title,summary,content_html,image_url,category,source_name,source_url,item_url,published_at,first_seen_at,updated_at,raw_json,status)
    SELECT ?,json_extract(value,'$.sourceId'),json_extract(value,'$.slug'),json_extract(value,'$.title'),json_extract(value,'$.summary'),json_extract(value,'$.contentHtml'),json_extract(value,'$.imageUrl'),json_extract(value,'$.category'),json_extract(value,'$.sourceName'),json_extract(value,'$.sourceUrl'),json_extract(value,'$.itemUrl'),json_extract(value,'$.publishedAt'),?,?,json_extract(value,'$.rawJson'),'published'
    FROM json_each(?) WHERE true
    ON CONFLICT(source_key,source_id) DO UPDATE SET slug=excluded.slug,title=excluded.title,summary=excluded.summary,content_html=excluded.content_html,image_url=excluded.image_url,category=excluded.category,source_name=excluded.source_name,source_url=excluded.source_url,item_url=excluded.item_url,published_at=excluded.published_at,updated_at=excluded.updated_at,raw_json=excluded.raw_json,status='published'`;
  for (const chunk of chunks) {
    const result = await db.prepare(sql).bind(siteKey, now, now, JSON.stringify(chunk)).run();
    written += Number(result.meta?.changes || 0);
  }
  return written;
}

async function runSite(siteKey, binding, env, now) {
  const db = env[binding];
  if (!db) return { site: siteKey, status: 'skipped', error: `Missing ${binding} binding` };
  const started = now;
  const run = await db.prepare(`INSERT INTO ingestion_runs(site_key,started_at,status) VALUES(?,?,'running') RETURNING id`).bind(siteKey, started).first();
  try {
    const items = await adapters[siteKey]({ db, env, now, siteKey });
    const written = await upsert(db, siteKey, items, now);
    await db.prepare(`UPDATE ingestion_runs SET finished_at=?,status='success',items_seen=?,items_written=? WHERE id=?`).bind(new Date().toISOString(),items.length,written,run.id).run();
    return { site:siteKey,status:'success',seen:items.length,written };
  } catch (error) {
    await db.prepare(`UPDATE ingestion_runs SET finished_at=?,status='failed',error_message=? WHERE id=?`).bind(new Date().toISOString(),String(error?.message||error).slice(0,1000),run.id).run();
    return { site:siteKey,status:'failed',error:String(error?.message||error) };
  }
}

async function runSites(env, selected = null) {
  const now = new Date().toISOString();
  const wanted = selected ? new Set(selected) : null;
  const results = [];
  for (const [site,binding] of SITES) {
    if (wanted && !wanted.has(site)) continue;
    results.push(await runSite(site,binding,env,now));
  }
  console.log(JSON.stringify({ at:now, results }));
  return results;
}

export default {
  async scheduled(controller, env, ctx) {
    const selected = CRON_GROUPS[controller.cron] || SITES.map(([site]) => site);
    ctx.waitUntil(runSites(env, selected));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health') return Response.json({ ok:true, schedule:'each site every 8 hours', cronGroups:CRON_GROUPS });
    if (url.pathname === '/run') {
      const auth = request.headers.get('authorization');
      if (!env.ADMIN_TOKEN || auth !== `Bearer ${env.ADMIN_TOKEN}`) return Response.json({ error:'Unauthorized' },{status:401});
      const site = url.searchParams.get('site');
      if (site && !adapters[site]) return Response.json({ error:'Unknown site' },{status:400});
      return Response.json({ results:await runSites(env,site?[site]:null) });
    }
    return Response.json({ message:'Utility Sites D1 publisher', health:'/health' });
  },
};
