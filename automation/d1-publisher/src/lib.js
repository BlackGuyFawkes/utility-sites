export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const clean = (value = '', max = 5000) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const slugify = (value = '') => clean(value, 180).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
export const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const stripHtml = (value = '') => String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
export const summary = (value = '', max = 280) => { const text = stripHtml(value); return text.length > max ? `${text.slice(0, max - 1).trim()}…` : text; };
export const num = (value) => Number.isFinite(Number(value)) ? Number(value) : null;
export const money = (value, currency = 'USD') => num(value) === null ? 'Not reported' : new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value));
export const number = (value) => num(value) === null ? 'Not reported' : Number(value).toLocaleString('en-US');
export const listHtml = (items = []) => `<ul>${items.filter(Boolean).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
export const tableHtml = (headers, rows) => `<div style="overflow:auto"><table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const paragraphs = (items = []) => items.filter(Boolean).map((item) => `<p>${esc(item)}</p>`).join('');
export const isoDate = (value) => { if (!value) return null; const date = new Date(value); return Number.isNaN(date.getTime()) ? clean(value, 40) : date.toISOString(); };
export const bucket8h = (date = new Date()) => { const hour = Math.floor(date.getUTCHours() / 8) * 8; return `${date.toISOString().slice(0, 10)}T${String(hour).padStart(2, '0')}:00:00Z`; };
export const safeJson = (value, max = 50000) => { try { return JSON.stringify(value).slice(0, max); } catch { return null; } };

export function makeItem({ sourceId, title, summaryText, contentHtml, imageUrl, category, sourceName, sourceUrl, itemUrl, publishedAt, raw, slugHint }) {
  const id = clean(sourceId, 240);
  if (!id || !title) return null;
  const shortId = slugify(id).slice(-36) || crypto.randomUUID().slice(0, 8);
  return {
    sourceId: id,
    slug: `${slugify(slugHint || title) || 'update'}-${shortId}`.slice(0, 150),
    title: clean(title, 500),
    summary: summary(summaryText || title, 500),
    contentHtml: contentHtml || `<p>${esc(summaryText || title)}</p>`,
    imageUrl: /^https?:\/\//i.test(String(imageUrl || '')) ? String(imageUrl) : null,
    category: clean(category || 'Update', 140),
    sourceName: clean(sourceName || 'External API', 160),
    sourceUrl: /^https?:\/\//i.test(String(sourceUrl || '')) ? String(sourceUrl) : null,
    itemUrl: /^https?:\/\//i.test(String(itemUrl || '')) ? String(itemUrl) : null,
    publishedAt: isoDate(publishedAt),
    rawJson: safeJson(raw),
  };
}

export async function fetchJson(url, options = {}) {
  const retries = options.retries ?? 2;
  let last;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 20000);
    try {
      const response = await fetch(url, { ...options, headers: { Accept: 'application/json', 'User-Agent': 'UtilitySites-D1-Publisher/1.0', ...(options.headers || {}) }, signal: controller.signal });
      clearTimeout(timer);
      if (response.ok) return response.json();
      const body = (await response.text()).slice(0, 220);
      const error = new Error(`HTTP ${response.status}: ${body}`); error.status = response.status;
      if ((response.status === 429 || response.status >= 500) && attempt < retries) { await sleep(800 * (attempt + 1)); continue; }
      throw error;
    } catch (error) {
      clearTimeout(timer); last = error;
      if (attempt < retries) { await sleep(800 * (attempt + 1)); continue; }
    }
  }
  throw last;
}

export async function getState(db, siteKey, key, fallback) {
  const row = await db.prepare('SELECT state_value FROM sync_state WHERE site_key = ? AND state_key = ?').bind(siteKey, key).first();
  if (!row?.state_value) return fallback;
  try { return JSON.parse(row.state_value); } catch { return row.state_value; }
}
export async function setState(db, siteKey, key, value, now = new Date().toISOString()) {
  await db.prepare(`INSERT INTO sync_state(site_key,state_key,state_value,updated_at) VALUES(?,?,?,?) ON CONFLICT(site_key,state_key) DO UPDATE SET state_value=excluded.state_value,updated_at=excluded.updated_at`).bind(siteKey, key, JSON.stringify(value), now).run();
}
