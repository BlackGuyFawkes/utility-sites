// CoinGecko keyless API client (attribution required) + CryptoCompare fallback
const CG = 'https://api.coingecko.com/api/v3';

export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_1h_in_currency?: number;
  price_change_percentage_24h_in_currency?: number;
  price_change_percentage_7d_in_currency?: number;
  sparkline_in_7d?: { price: number[] };
  circulating_supply?: number;
  ath?: number;
  atl?: number;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  image: { large: string; small: string };
  description: { en: string };
  market_data: {
    current_price: Record<string, number>;
    market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_30d: number;
    price_change_percentage_1y: number;
    ath: Record<string, number>;
    ath_date: Record<string, string>;
    atl: Record<string, number>;
    circulating_supply: number;
    max_supply: number | null;
    total_supply: number | null;
  };
  genesis_date: string | null;
  market_cap_rank: number;
  links: { homepage: string[] };
}

export const FIATS = ['usd', 'cad', 'eur', 'gbp', 'jpy', 'aud'] as const;
export type Fiat = (typeof FIATS)[number];
export const FIAT_SYMBOLS: Record<Fiat, string> = { usd: '$', cad: 'CA$', eur: '€', gbp: '£', jpy: '¥', aud: 'A$' };

// Simple TTL cache to respect ~30 req/min demo rate limit
const cache = new Map<string, { t: number; data: unknown }>();
function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < ttlMs) return Promise.resolve(hit.data as T);
  return fn().then((data) => { cache.set(key, { t: Date.now(), data }); return data; });
}

async function getJSON(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchMarkets(fiat: Fiat = 'usd', perPage = 100): Promise<CoinMarket[]> {
  return cached(`markets-${fiat}-${perPage}`, 60_000, () =>
    getJSON(
      `${CG}/coins/markets?vs_currency=${fiat}&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=true&price_change_percentage=1h,24h,7d`
    )
  );
}

export async function fetchCoin(id: string): Promise<CoinDetail> {
  return cached(`coin-${id}`, 120_000, () =>
    getJSON(
      `${CG}/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false`
    )
  );
}

export async function fetchChart(id: string, fiat: Fiat, days: number): Promise<[number, number][]> {
  return cached(`chart-${id}-${fiat}-${days}`, 120_000, async () => {
    const data = await getJSON(`${CG}/coins/${id}/market_chart?vs_currency=${fiat}&days=${days}`);
    return (data.prices ?? []) as [number, number][];
  });
}

export async function fetchSimplePrice(ids: string[], fiats: string[]): Promise<Record<string, Record<string, number>>> {
  // short TTL — converter freshness matters
  return cached(`price-${ids.join()}-${fiats.join()}`, 30_000, () =>
    getJSON(`${CG}/simple/price?ids=${ids.join(',')}&vs_currencies=${fiats.join(',')}`)
  );
}

export async function searchCoins(query: string): Promise<{ id: string; name: string; symbol: string; thumb: string; market_cap_rank: number | null }[]> {
  const data = await getJSON(`${CG}/search?query=${encodeURIComponent(query)}`);
  return (data.coins ?? []).slice(0, 10);
}

// CryptoCompare fallback for top-coin prices when CoinGecko rate-limits
export async function fetchFallbackPrice(symbol: string, fiats: string[]): Promise<Record<string, number>> {
  const data = await getJSON(`https://min-api.cryptocompare.com/data/price?fsym=${encodeURIComponent(symbol.toUpperCase())}&tsyms=${fiats.map((f) => f.toUpperCase()).join(',')}`);
  const out: Record<string, number> = {};
  for (const f of fiats) out[f] = data[f.toUpperCase()];
  return out;
}

export function formatMoney(v: number | undefined | null, fiat: Fiat = 'usd'): string {
  if (v === undefined || v === null) return '—';
  const sym = FIAT_SYMBOLS[fiat];
  if (v >= 1) return sym + v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return sym + v.toLocaleString(undefined, { maximumFractionDigits: 6 });
}

export function formatBig(v: number | undefined | null, fiat: Fiat = 'usd'): string {
  if (v === undefined || v === null) return '—';
  const sym = FIAT_SYMBOLS[fiat];
  if (v >= 1e12) return `${sym}${(v / 1e12).toFixed(2)}T`;
  if (v >= 1e9) return `${sym}${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `${sym}${(v / 1e6).toFixed(2)}M`;
  return sym + v.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export function slugToIdGuess(slug: string): string {
  // converter routes like /convert/bitcoin-to-usd → id is everything before last "-to-xxx"
  return slug;
}
