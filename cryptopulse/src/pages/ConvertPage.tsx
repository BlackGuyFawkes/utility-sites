import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { fetchSimplePrice, searchCoins, FIATS, FIAT_SYMBOLS, type Fiat } from '@/lib/api';
import { ArrowLeftRight } from 'lucide-react';

export default function ConvertPage() {
  const { pair } = useParams();
  const navigate = useNavigate();

  // parse "{coin-id}-to-{fiat}" — split on LAST "-to-" so ids containing dashes work
  let initialCoin = 'bitcoin';
  let initialFiat: Fiat = 'usd';
  if (pair) {
    const idx = pair.lastIndexOf('-to-');
    if (idx > 0) {
      initialCoin = pair.slice(0, idx);
      const f = pair.slice(idx + 4) as Fiat;
      if ((FIATS as readonly string[]).includes(f)) initialFiat = f;
    }
  }

  const [coin, setCoin] = useState(initialCoin);
  const [coinLabel, setCoinLabel] = useState(initialCoin);
  const [fiat, setFiat] = useState<Fiat>(initialFiat);
  const [amount, setAmount] = useState('1');
  const [price, setPrice] = useState<number | null>(null);
  const [updated, setUpdated] = useState<Date | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<{ id: string; name: string; symbol: string; thumb: string }[]>([]);

  useEffect(() => {
    setError(false);
    fetchSimplePrice([coin], [fiat])
      .then((d) => {
        const p = d?.[coin]?.[fiat];
        if (typeof p === 'number') { setPrice(p); setUpdated(new Date()); }
        else setError(true);
      })
      .catch(() => setError(true));
  }, [coin, fiat]);

  useEffect(() => {
    if (!q.trim()) { setHits([]); return; }
    const t = setTimeout(() => searchCoins(q).then(setHits).catch(() => {}), 350);
    return () => clearTimeout(t);
  }, [q]);

  const amt = parseFloat(amount) || 0;
  const result = price !== null ? amt * price : null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold capitalize">{coinLabel} to {fiat.toUpperCase()} converter</h1>
        <p className="text-sm text-muted-foreground">Live rate, refreshed every 30 seconds.</p>
      </div>

      <div className="rounded-2xl border p-6 space-y-5">
        <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-2 relative">
            <label className="text-xs font-medium text-muted-foreground uppercase">Crypto</label>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={coinLabel}
              className="w-full rounded-lg border bg-muted/50 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-500"
            />
            {hits.length > 0 && (
              <div className="absolute top-full mt-1 w-full rounded-xl border bg-popover shadow-lg overflow-hidden z-50">
                {hits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => {
                      setCoin(h.id); setCoinLabel(h.name); setQ(''); setHits([]);
                      navigate(`/convert/${h.id}-to-${fiat}`, { replace: true });
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted text-left text-sm"
                  >
                    <img src={h.thumb} alt="" className="h-5 w-5 rounded-full" />
                    {h.name} <span className="text-xs text-muted-foreground uppercase">{h.symbol}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <ArrowLeftRight className="h-5 w-5 text-muted-foreground mx-auto mb-2.5" />
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase">Fiat</label>
            <div className="flex flex-wrap gap-1">
              {FIATS.map((f) => (
                <button
                  key={f}
                  onClick={() => { setFiat(f); navigate(`/convert/${coin}-to-${f}`, { replace: true }); }}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium uppercase transition ${f === fiat ? 'bg-amber-500 text-black' : 'border hover:bg-muted'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase">Amount</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            className="w-full rounded-lg border bg-muted/50 px-3 py-2.5 text-lg outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="rounded-xl bg-muted/50 p-5 text-center">
          {error ? (
            <p className="text-sm text-muted-foreground">Rate unavailable — API limit reached, retry in a minute.</p>
          ) : result === null ? (
            <div className="h-10 rounded bg-muted animate-pulse" />
          ) : (
            <>
              <p className="text-3xl font-bold">
                {amt.toLocaleString()} {coinLabel} ={' '}
                {FIAT_SYMBOLS[fiat]}{result.toLocaleString(undefined, { maximumFractionDigits: result >= 1 ? 2 : 6 })}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                1 {coinLabel} = {FIAT_SYMBOLS[fiat]}{price!.toLocaleString(undefined, { maximumFractionDigits: price! >= 1 ? 2 : 8 })}
                {updated && ` · updated ${updated.toLocaleTimeString()}`}
              </p>
            </>
          )}
        </div>
      </div>

      <section className="text-sm">
        <h2 className="font-semibold mb-2">Popular conversions</h2>
        <div className="flex flex-wrap gap-2">
          {['bitcoin', 'ethereum', 'solana', 'dogecoin', 'xrp', 'cardano'].flatMap((c) =>
            (['usd', 'cad'] as Fiat[]).filter((f) => !(c === coin && f === fiat)).map((f) => (
              <Link key={`${c}-${f}`} to={`/convert/${c}-to-${f}`} className="rounded-full border px-3 py-1.5 hover:bg-muted capitalize">
                {c} → {f.toUpperCase()}
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
