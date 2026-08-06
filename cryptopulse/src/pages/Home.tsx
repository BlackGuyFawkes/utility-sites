import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchMarkets, formatMoney, formatBig, FIATS, FIAT_SYMBOLS, type CoinMarket, type Fiat } from '@/lib/api';
import Sparkline from '@/components/Sparkline';
import { TrendingUp, Calculator } from 'lucide-react';
import LatestUpdates from '../components/LatestUpdates';

function Change({ v }: { v?: number }) {
  if (v === undefined || v === null) return <span className="text-muted-foreground">—</span>;
  return <span className={v >= 0 ? 'text-green-600' : 'text-red-600'}>{v >= 0 ? '▲' : '▼'} {Math.abs(v).toFixed(2)}%</span>;
}

export default function Home() {
  const [fiat, setFiat] = useState<Fiat>((localStorage.getItem('fiat') as Fiat) || 'usd');
  const [coins, setCoins] = useState<CoinMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    localStorage.setItem('fiat', fiat);
    setLoading(true);
    fetchMarkets(fiat)
      .then((c) => { setCoins(c); setError(false); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [fiat]);

  return (
    <div className="space-y-6">
      <LatestUpdates />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><TrendingUp className="h-7 w-7 text-amber-500" /> Top cryptocurrencies</h1>
          <p className="text-sm text-muted-foreground mt-1">Live prices by market cap — updates every minute.</p>
        </div>
        <div className="flex gap-1 rounded-full border p-1">
          {FIATS.map((f) => (
            <button
              key={f}
              onClick={() => setFiat(f)}
              className={`rounded-full px-3 py-1 text-xs font-medium uppercase transition ${f === fiat ? 'bg-amber-500 text-black' : 'hover:bg-muted'}`}
            >
              {FIAT_SYMBOLS[f]} {f}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-500/50 bg-amber-50 dark:bg-amber-950/30 p-4 text-sm">
          Rate limit reached — prices refresh in about a minute. Please wait and reload.
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">Coin</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">1h</th>
              <th className="px-4 py-3 text-right">24h</th>
              <th className="px-4 py-3 text-right hidden md:table-cell">7d</th>
              <th className="px-4 py-3 text-right hidden lg:table-cell">Market cap</th>
              <th className="px-4 py-3 text-right hidden lg:table-cell">Volume 24h</th>
              <th className="px-4 py-3 text-right hidden md:table-cell">Last 7 days</th>
              <th className="px-4 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 15 }).map((_, i) => (
                  <tr key={i} className="border-t"><td colSpan={10} className="px-4 py-4"><div className="h-5 rounded bg-muted animate-pulse" /></td></tr>
                ))
              : coins.map((c) => (
                  <tr key={c.id} className="border-t hover:bg-muted/40">
                    <td className="px-4 py-3 text-muted-foreground">{c.market_cap_rank}</td>
                    <td className="px-4 py-3">
                      <Link to={`/coin/${c.id}`} className="flex items-center gap-2 hover:text-amber-500">
                        <img src={c.image} alt="" className="h-6 w-6 rounded-full" loading="lazy" />
                        <span className="font-medium">{c.name}</span>
                        <span className="text-xs text-muted-foreground uppercase">{c.symbol}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{formatMoney(c.current_price, fiat)}</td>
                    <td className="px-4 py-3 text-right"><Change v={c.price_change_percentage_1h_in_currency} /></td>
                    <td className="px-4 py-3 text-right"><Change v={c.price_change_percentage_24h_in_currency} /></td>
                    <td className="px-4 py-3 text-right hidden md:table-cell"><Change v={c.price_change_percentage_7d_in_currency} /></td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell">{formatBig(c.market_cap, fiat)}</td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell">{formatBig(c.total_volume, fiat)}</td>
                    <td className="px-4 py-3 text-right hidden md:table-cell">
                      <Sparkline data={c.sparkline_in_7d?.price ?? []} positive={(c.price_change_percentage_7d_in_currency ?? 0) >= 0} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/convert/${c.id}-to-${fiat}`} title={`Convert ${c.name}`}>
                        <Calculator className="h-4 w-4 text-muted-foreground hover:text-amber-500 inline" />
                      </Link>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
