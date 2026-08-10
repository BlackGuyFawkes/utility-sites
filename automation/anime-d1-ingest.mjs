#!/usr/bin/env node

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!accountId || !token) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN.');
  process.exit(1);
}

const DATABASE_NAME = 'anime-content';
const KITSU = 'https://kitsu.io/api/edge';
const cfBase = `https://api.cloudflare.com/client/v4/accounts/${accountId}`;
const cfHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const clean = (value = '', max = 5000) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const stripHtml = (value = '') => String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const summary = (value = '', max = 500) => {
  const text = stripHtml(value);
  return text.length > max ? `${text.slice(0, max - 1).trim()}…` : text;
};
const slugify = (value = '') => clean(value, 180)
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')
  .slice(0, 100);
const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const tableHtml = (rows = []) => `<div style="overflow:auto"><table><thead><tr><th>Detail</th><th>Value</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`;

async function cfApi(path, options = {}) {
  const response = await fetch(`${cfBase}${path}`, {
    ...options,
    headers: { ...cfHeaders, ...(options.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.success === false) {
    throw new Error(`${options.method || 'GET'} ${path} failed: ${JSON.stringify(body.errors || body)}`);
  }
  return body;
}

async function query(databaseId, sql, params = []) {
  const body = await cfApi(`/d1/database/${databaseId}/query`, {
    method: 'POST',
    body: JSON.stringify({ sql, params }),
  });
  return body.result?.[0] || {};
}

async function getDatabaseId() {
  let page = 1;
  while (true) {
    const body = await cfApi(`/d1/database?page=${page}&per_page=100`);
    const found = (body.result || []).find((db) => db.name === DATABASE_NAME);
    if (found?.uuid) return found.uuid;
    if (page >= Number(body.result_info?.total_pages || 1)) break;
    page += 1;
  }
  throw new Error(`D1 database ${DATABASE_NAME} was not found.`);
}

async function fetchKitsu(resource, params = {}) {
  const url = new URL(`${KITSU}/${resource}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }

  let lastError;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000);
      const response = await fetch(url, {
        headers: {
          Accept: 'application/vnd.api+json',
          'Content-Type': 'application/vnd.api+json',
          'User-Agent': 'UtilitySites-Kitsu-Ingest/1.0',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);
      const text = await response.text();
      if (response.ok) {
        const body = JSON.parse(text);
        if (!Array.isArray(body?.data)) throw new Error(`Kitsu returned an unexpected response for ${resource}.`);
        return body;
      }
      lastError = new Error(`Kitsu HTTP ${response.status}: ${text.slice(0, 300)}`);
      if (![429, 500, 502, 503, 504].includes(response.status)) throw lastError;
    } catch (error) {
      lastError = error;
    }
    await sleep(1500 * (attempt + 1));
  }
  throw lastError || new Error(`Kitsu request failed for ${resource}.`);
}

function titleFor(attrs = {}) {
  return attrs.canonicalTitle || attrs.titles?.en || attrs.titles?.en_jp || attrs.titles?.ja_jp || attrs.slug || 'Untitled';
}

function makeItem(row, kind) {
  if (!row?.id || !row?.attributes) return null;
  const a = row.attributes;
  const title = titleFor(a);
  const text = a.synopsis || a.description || `${title} profile from Kitsu.`;
  const image = a.posterImage?.large || a.posterImage?.medium || a.posterImage?.original || a.coverImage?.large || a.coverImage?.original || null;
  const sourceId = `${kind}:${row.id}`;
  const shortId = slugify(sourceId).slice(-36);

  const facts = kind === 'manga'
    ? [
        ['Type', a.subtype || 'Manga'],
        ['Status', a.status || 'Unknown'],
        ['Chapters', a.chapterCount ?? 'Unknown'],
        ['Volumes', a.volumeCount ?? 'Unknown'],
        ['Average rating', a.averageRating ? `${a.averageRating}%` : 'Not rated'],
        ['Start date', a.startDate || 'Not reported'],
      ]
    : [
        ['Type', a.subtype || 'Anime'],
        ['Status', a.status || 'Unknown'],
        ['Episodes', a.episodeCount ?? 'Unknown'],
        ['Episode length', a.episodeLength ? `${a.episodeLength} min` : 'Unknown'],
        ['Average rating', a.averageRating ? `${a.averageRating}%` : 'Not rated'],
        ['Start date', a.startDate || 'Not reported'],
      ];

  return {
    sourceId,
    slug: `${slugify(title) || kind}-${shortId}`.slice(0, 150),
    title: clean(title, 500),
    summary: summary(text),
    contentHtml: `<p>${esc(summary(text, 1800))}</p>${tableHtml(facts)}`,
    imageUrl: image,
    category: kind === 'manga' ? 'Manga profile' : 'Anime profile',
    sourceName: 'Kitsu API',
    sourceUrl: 'https://kitsu.io/',
    itemUrl: row.links?.self || null,
    publishedAt: a.updatedAt || a.startDate || a.createdAt || null,
    rawJson: JSON.stringify(row).slice(0, 50000),
  };
}

async function getState(databaseId, siteKey, key, fallback) {
  const result = await query(databaseId, 'SELECT state_value FROM sync_state WHERE site_key=? AND state_key=?', [siteKey, key]);
  const raw = result.results?.[0]?.state_value;
  if (raw == null) return fallback;
  try { return JSON.parse(raw); } catch { return raw; }
}

async function setState(databaseId, siteKey, key, value, now) {
  await query(
    databaseId,
    'INSERT INTO sync_state(site_key,state_key,state_value,updated_at) VALUES(?,?,?,?) ON CONFLICT(site_key,state_key) DO UPDATE SET state_value=excluded.state_value,updated_at=excluded.updated_at',
    [siteKey, key, JSON.stringify(value), now],
  );
}

async function upsert(databaseId, siteKey, items, now) {
  const sql = `INSERT INTO content_items(source_key,source_id,slug,title,summary,content_html,image_url,category,source_name,source_url,item_url,published_at,first_seen_at,updated_at,raw_json,status)
    SELECT ?,json_extract(value,'$.sourceId'),json_extract(value,'$.slug'),json_extract(value,'$.title'),json_extract(value,'$.summary'),json_extract(value,'$.contentHtml'),json_extract(value,'$.imageUrl'),json_extract(value,'$.category'),json_extract(value,'$.sourceName'),json_extract(value,'$.sourceUrl'),json_extract(value,'$.itemUrl'),json_extract(value,'$.publishedAt'),?,?,json_extract(value,'$.rawJson'),'published'
    FROM json_each(?) WHERE true
    ON CONFLICT(source_key,source_id) DO UPDATE SET slug=excluded.slug,title=excluded.title,summary=excluded.summary,content_html=excluded.content_html,image_url=excluded.image_url,category=excluded.category,source_name=excluded.source_name,source_url=excluded.source_url,item_url=excluded.item_url,published_at=excluded.published_at,updated_at=excluded.updated_at,raw_json=excluded.raw_json,status='published'`;

  let written = 0;
  for (let i = 0; i < items.length; i += 50) {
    const chunk = items.slice(i, i + 50);
    const result = await query(databaseId, sql, [siteKey, now, now, JSON.stringify(chunk)]);
    written += Number(result.meta?.changes || 0);
  }
  return written;
}

async function collectKind(databaseId, siteKey, kind) {
  const resource = kind === 'manga' ? 'manga' : 'anime';
  const stateKey = `kitsu_${kind}_backfill_offset`;
  let offset = Number(await getState(databaseId, siteKey, stateKey, 0)) || 0;
  const collected = [];

  // Always collect the most recently updated records first.
  const recent = await fetchKitsu(resource, {
    'page[limit]': 20,
    'page[offset]': 0,
    sort: '-updatedAt',
  });
  collected.push(...recent.data);
  await sleep(500);

  // Then steadily backfill older catalogue pages so the database keeps growing.
  let total = Number(recent.meta?.count || 0);
  for (let page = 0; page < 4; page += 1) {
    const body = await fetchKitsu(resource, {
      'page[limit]': 20,
      'page[offset]': offset,
      sort: 'id',
    });
    collected.push(...body.data);
    total = Number(body.meta?.count || total || 0);
    offset += 20;
    if (total > 0 && offset >= total) offset = 0;
    await sleep(500);
  }

  const now = new Date().toISOString();
  await setState(databaseId, siteKey, stateKey, offset, now);

  const unique = new Map();
  for (const row of collected) {
    const item = makeItem(row, kind);
    if (item) unique.set(item.sourceId, item);
  }
  return [...unique.values()];
}

async function runSite(databaseId, siteKey, kinds) {
  const startedAt = new Date().toISOString();
  const run = await query(databaseId, "INSERT INTO ingestion_runs(site_key,started_at,status) VALUES(?,?,'running') RETURNING id", [siteKey, startedAt]);
  const runId = run.results?.[0]?.id;

  try {
    const items = [];
    for (const kind of kinds) {
      items.push(...await collectKind(databaseId, siteKey, kind));
    }
    if (!items.length) throw new Error('Kitsu returned no usable records.');

    const deduped = [...new Map(items.map((item) => [item.sourceId, item])).values()];
    const now = new Date().toISOString();
    const written = await upsert(databaseId, siteKey, deduped, now);

    if (runId) {
      await query(databaseId, "UPDATE ingestion_runs SET finished_at=?,status='success',items_seen=?,items_written=?,error_message=NULL WHERE id=?", [now, deduped.length, written, runId]);
    }
    return { site: siteKey, status: 'success', source: 'Kitsu', seen: deduped.length, written };
  } catch (error) {
    const now = new Date().toISOString();
    if (runId) {
      await query(databaseId, "UPDATE ingestion_runs SET finished_at=?,status='failed',error_message=? WHERE id=?", [now, String(error?.message || error).slice(0, 1000), runId]).catch(() => {});
    }
    return { site: siteKey, status: 'failed', error: String(error?.message || error) };
  }
}

const databaseId = await getDatabaseId();
const results = [];
results.push(await runSite(databaseId, 'anime-universe', ['anime']));
await sleep(1000);
results.push(await runSite(databaseId, 'animeindex', ['anime', 'manga']));
console.log(JSON.stringify({ results }, null, 2));
if (results.some((r) => r.status !== 'success')) process.exit(1);
