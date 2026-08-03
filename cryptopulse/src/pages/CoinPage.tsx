import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { fetchCoin, fetchChart, formatMoney, formatBig, FIAT_SYMBOLS, type CoinDetail, type Fiat } from '@/lib/api';
import { ArrowLeft, Calculator } from 'lucide-react';

const RANGES = [{ d: 1, label: '24H' }, { d: 7, label: '7D' }, { d: 30, label: '30D' }, { d: 365, label: '1Y' }];

function Pct({ v, label }: { v?: number; label: string }) {
  if (v === undefined || v === null) return null;
  return (
    <div className="rounded-xl border p-3 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`font-semibold ${v >= 0 ? 'text-green-600' : 'text-red-600'}`}>{v >= 0 ? '+' : ''}{v.toFixed(2)}%</p>
    </div>
  );
}

export default function CoinPage() {
  const { id } = useParams();
  const fiat: Fiat = (localStorage.getItem('fiat') as Fiat) || 'usd';
  const [coin, setCoin] = useState<CoinDetail | null>(null);
  const [prices, setPrices] = useState<[number, number][]>([]);
  const [days, setDays] = useState(7);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setError(false);
    fetchCoin(id).then(setCoin).catch(() => setError(true));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    fetchChart(id, fiat, days).then(setPrices).catch(() => setPrices([]));
  }, [id, fiat, days]);

  const chart = useMemo(() => {
    if (prices.length < 2) return null;
    const W = 800, H = 260;
    const vals = prices.map((p) => p[1]);
    const min = Math.min(...vals), max = Math.max(...vals);
    const range = max - min || 1;
    const step = W / (prices.length - 1);
    const pts = prices.map((p, i) => `${(i * step).toFixed(1)},${(H - ((p[1] - min) / range) * (H - 10) - 5).toFixed(1)}`).join(' ');
    const up = vals[vals.length - 1] >= vals[0];
    return { pts, up, min, max };
  }, [prices]);

  if (error)
    return (
      <div className="text-center py-16 space-y-4">
        <h1 className="text-2xl font-bold">Couldn't load this coin</h1>
        <p className="text-muted-foreground">Rate limit or unknown coin. Try again in a minute.</p>
        <Link to="/" className="inline-flex items-center gap-1 text-amber-500 underline"><ArrowLeft className="h-4 w-4" /> Back to markets</Link>
      </div>
    );
  if (!coin) return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;

  const md = coin.market_data;
  const desc = (coin.description?.en ?? '').replace(/<[^>]+>/g, '').split('. ').slice(0, 3).join('. ');

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <img src={coin.image.large} alt="" className="h-16 w-16 rounded-full" />
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{coin.name} <span className="text-lg text-muted-foreground uppercase">{coin.symbol}</span></h1>
          <p className="text-sm text-muted-foreground">Rank #{coin.market_cap_rank ?? '—'}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">{formatMoney(md.current_price?.[fiat], fiat)}</p>
          <p className={`text-sm font-medium ${(md.price_change_percentage_24h ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {(md.price_change_percentage_24h ?? 0) >= 0 ? '▲' : '▼'} {Math.abs(md.price_change_percentage_24h ?? 0).toFixed(2)}% (24h)
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        {RANGES.map((r) => (
          <button
            key={r.d}
            onClick={() => setDays(r.d)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${days === r.d ? 'bg-amber-500 text-black' : 'border hover:bg-muted'}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border p-4">
        {chart ? (
          <svg viewBox="0 0 800 260" className="w-full">
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chart.up ? '#16a34a' : '#dc2626'} stopOpacity="0.25" />
                <stop offset="100%" stopColor={chart.up ? '#16a34a' : '#dc2626'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={`0,260 ${chart.pts} 800,260`} fill="url(#g)" />
            <polyline points={chart.pts} fill="none" stroke={chart.up ? '#16a34a' : '#dc2626'} strokeWidth="2" />
          </svg>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">Loading chart…</div>
        )}
        <div className="flex justify-between text-xs text-muted-foreground px-1">
          <span>{formatMoney(chart?.min, fiat)}</span>
          <span>{formatMoney(chart?.max, fiat)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Pct v={md.price_change_percentage_24h} label="24 hours" />
        <Pct v={md.price_change_percentage_7d} label="7 days" />
        <Pct v={md.price_change_percentage_30d} label="30 days" />
        <Pct v={md.price_change_percentage_1y} label="1 year" />
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-sm">
        {[
          ['Market cap', formatBig(md.market_cap?.[fiat], fiat)],
          ['24h volume', formatBig(md.total_volume?.[fiat], fiat)],
          ['Circulating supply', md.circulating_supply ? `${md.circulating_supply.toLocaleString()} ${coin.symbol.toUpperCase()}` : '—'],
          ['Max supply', md.max_supply ? md.max_supply.toLocaleString() : '∞'],
          [`All-time high`, `${formatMoney(md.ath?.[fiat], fiat)}${md.ath_date?.[fiat] ? ` (${new Date(md.ath_date[fiat]).toLocaleDateString()})` : ''}`],
          ['All-time low', formatMoney(md.atl?.[fiat], fiat)],
        ].map(([k, v]) => (
          <div key={k as string} className="flex justify-between rounded-xl border px-4 py-3">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-medium">{v}</span>
          </div>
        ))}
      </div>

      {desc && (
        <section>
          <h2 className="text-xl font-semibold mb-2">About {coin.name}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{desc}.</p>
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <Link to={`/convert/${coin.id}-to-${fiat}`} className="inline-flex items-center gap-2 rounded-full bg-amber-500 text-black px-6 py-2 text-sm font-medium hover:bg-amber-400">
          <Calculator className="h-4 w-4" /> Convert {coin.symbol.toUpperCase()} to {fiat.toUpperCase()}
        </Link>
        {['usd', 'cad'].filter((f) => f !== fiat).map((f) => (
          <Link key={f} to={`/convert/${coin.id}-to-${f}`} className="rounded-full border px-6 py-2 text-sm hover:bg-muted">
            {coin.symbol.toUpperCase()} → {FIAT_SYMBOLS[f as Fiat]} {f.toUpperCase()}
          </Link>
        ))}
      </div>
    </div>
  );
}
