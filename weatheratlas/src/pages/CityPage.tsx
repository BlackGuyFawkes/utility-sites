import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import {
  geocode, geocodeById, fetchForecast, fetchYearArchive, fetchDateHistory, monthlyNorms,
  wmo, MONTHS, type GeoPlace, type Forecast, type MonthNorm, type ArchiveDay,
} from '@/lib/api';
import { Temp, useUnits } from '@/components/Layout';
import { Droplets, Wind, Sunrise, Sunset, Gauge } from 'lucide-react';

type Tab = 'forecast' | 'climate' | 'history';

export default function CityPage() {
  const { ident } = useParams();
  const [params] = useSearchParams();
  const { units, toggle } = useUnits();
  const [place, setPlace] = useState<GeoPlace | null>(null);
  const [tab, setTab] = useState<Tab>('forecast');
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [norms, setNorms] = useState<MonthNorm[] | null>(null);
  const [histDate, setHistDate] = useState('1995-06-15');
  const [histDay, setHistDay] = useState<ArchiveDay | null>(null);
  const [histLoading, setHistLoading] = useState(false);
  const [error, setError] = useState(false);

  // Resolve the place
  useEffect(() => {
    if (!ident) return;
    setError(false);
    const lat = parseFloat(params.get('lat') ?? '');
    const lon = parseFloat(params.get('lon') ?? '');
    if (/^\d+$/.test(ident)) {
      geocodeById(parseInt(ident)).then((p) => p ? setPlace(p) : setError(true)).catch(() => setError(true));
    } else if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      setPlace({ id: 0, name: ident.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), latitude: lat, longitude: lon });
    } else {
      geocode(ident.replace(/-/g, ' '), 1).then((r) => r[0] ? setPlace(r[0]) : setError(true)).catch(() => setError(true));
    }
  }, [ident, params]);

  useEffect(() => {
    if (!place) return;
    setForecast(null); setNorms(null); setHistDay(null);
    fetchForecast(place.latitude, place.longitude, units).then(setForecast).catch(() => {});
    fetchYearArchive(place.latitude, place.longitude, units).then((a) => setNorms(monthlyNorms(a))).catch(() => {});
  }, [place, units]);

  const lookupHistory = () => {
    if (!place || !histDate) return;
    setHistLoading(true);
    fetchDateHistory(place.latitude, place.longitude, histDate, units)
      .then(setHistDay)
      .catch(() => setHistDay(null))
      .finally(() => setHistLoading(false));
  };

  if (error)
    return (
      <div className="text-center py-16 space-y-4">
        <h1 className="text-2xl font-bold">Place not found</h1>
        <p className="text-muted-foreground">Try searching from the bar above.</p>
        <Link to="/" className="text-sky-500 underline">Back home</Link>
      </div>
    );
  if (!place) return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;

  const cur = forecast?.current;
  const tabs: [Tab, string][] = [['forecast', '7-day forecast'], ['climate', 'Climate by month'], ['history', 'Weather history']];
  const placeLabel = [place.name, (place as GeoPlace).admin1, place.country].filter(Boolean).join(', ');
  const deg = units === 'metric' ? '°C' : '°F';
  const precipUnit = units === 'metric' ? 'mm' : 'in';
  const windUnit = units === 'metric' ? 'km/h' : 'mph';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold capitalize">{placeLabel}</h1>
          <p className="text-sm text-muted-foreground">{place.latitude.toFixed(2)}°, {place.longitude.toFixed(2)}°</p>
        </div>
        <button onClick={toggle} className="rounded-full border px-4 py-1.5 text-sm hover:bg-muted">
          Switch to {units === 'metric' ? '°F / mph' : '°C / km/h'}
        </button>
      </div>

      {cur && (
        <div className="rounded-2xl border bg-gradient-to-br from-sky-500/10 to-transparent p-6 flex flex-wrap items-center gap-8">
          <div className="flex items-center gap-4">
            <span className="text-6xl">{wmo(cur.weather_code).icon}</span>
            <div>
              <p className="text-5xl font-bold">{Math.round(cur.temperature_2m)}{deg}</p>
              <p className="text-muted-foreground">{wmo(cur.weather_code).label}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-2 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground"><Temp c={cur.apparent_temperature} units={units} /> feels like</span>
            <span className="flex items-center gap-2 text-muted-foreground"><Droplets className="h-4 w-4" /> {cur.relative_humidity_2m}% humidity</span>
            <span className="flex items-center gap-2 text-muted-foreground"><Wind className="h-4 w-4" /> {Math.round(cur.wind_speed_10m)} {windUnit}</span>
            <span className="flex items-center gap-2 text-muted-foreground"><Gauge className="h-4 w-4" /> {Math.round(cur.pressure_msl)} hPa</span>
          </div>
        </div>
      )}

      <div className="flex gap-2 border-b">
        {tabs.map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${tab === t ? 'border-sky-500 text-sky-500' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'forecast' && (
        <div className="space-y-3">
          {!forecast ? <div className="h-64 rounded-xl bg-muted animate-pulse" /> : (
            forecast.daily.time.map((t, i) => (
              <div key={t} className="rounded-xl border px-4 py-3 flex flex-wrap items-center gap-4">
                <span className="w-24 font-medium">{new Date(t + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                <span className="text-2xl">{wmo(forecast.daily.weather_code[i]).icon}</span>
                <span className="w-32 text-sm text-muted-foreground">{wmo(forecast.daily.weather_code[i]).label}</span>
                <span className="ml-auto font-medium"><Temp c={forecast.daily.temperature_2m_max[i]} units={units} /> / <span className="text-muted-foreground"><Temp c={forecast.daily.temperature_2m_min[i]} units={units} /></span></span>
                <span className="w-20 text-sm text-sky-500 text-right">{forecast.daily.precipitation_probability_max?.[i] ?? 0}% 💧</span>
                <span className="hidden md:flex items-center gap-1 text-xs text-muted-foreground">
                  <Sunrise className="h-3 w-3" />{forecast.daily.sunrise[i].slice(11, 16)} <Sunset className="h-3 w-3 ml-2" />{forecast.daily.sunset[i].slice(11, 16)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'climate' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Monthly averages from the last 12 months of observed data — plan trips, moves and gardens.</p>
          {!norms ? <div className="h-64 rounded-xl bg-muted animate-pulse" /> : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Month</th>
                    <th className="px-4 py-3 text-right">Avg high</th>
                    <th className="px-4 py-3 text-right">Avg low</th>
                    <th className="px-4 py-3 text-right">Precipitation</th>
                    <th className="px-4 py-3 text-right">Rainy days</th>
                    <th className="px-4 py-3 text-right">Snowfall</th>
                  </tr>
                </thead>
                <tbody>
                  {norms.map((n) => (
                    <tr key={n.month} className="border-t hover:bg-muted/40">
                      <td className="px-4 py-2.5 font-medium">{MONTHS[n.month]}</td>
                      <td className="px-4 py-2.5 text-right"><Temp c={n.avgHigh} units={units} /></td>
                      <td className="px-4 py-2.5 text-right text-muted-foreground"><Temp c={n.avgLow} units={units} /></td>
                      <td className="px-4 py-2.5 text-right">{n.precip.toFixed(0)} {precipUnit}</td>
                      <td className="px-4 py-2.5 text-right">{n.rainDays}</td>
                      <td className="px-4 py-2.5 text-right">{n.snow > 0 ? `${n.snow.toFixed(0)} cm` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-4 max-w-xl">
          <p className="text-sm text-muted-foreground">Pick any date back to 1940 — birthday, wedding, the day you moved.</p>
          <div className="flex gap-3">
            <input
              type="date"
              value={histDate}
              min="1940-01-01"
              max={new Date(Date.now() - 5 * 864e5).toISOString().slice(0, 10)}
              onChange={(e) => setHistDate(e.target.value)}
              className="rounded-lg border bg-muted/50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button onClick={lookupHistory} className="rounded-lg bg-sky-500 text-white px-5 py-2 text-sm font-medium hover:bg-sky-600">
              Look up
            </button>
          </div>
          {histLoading && <div className="h-24 rounded-xl bg-muted animate-pulse" />}
          {histDay && histDay.time.length > 0 && !histLoading && (
            <div className="rounded-xl border p-5 space-y-2">
              <p className="font-semibold capitalize">{place.name} on {new Date(histDay.time[0] + 'T12:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p>High: <strong><Temp c={histDay.temperature_2m_max[0]} units={units} /></strong></p>
                <p>Low: <strong><Temp c={histDay.temperature_2m_min[0]} units={units} /></strong></p>
                <p>Precipitation: <strong>{(histDay.precipitation_sum[0] ?? 0).toFixed(1)} {precipUnit}</strong></p>
                <p>Snowfall: <strong>{histDay.snowfall_sum?.[0] ? `${histDay.snowfall_sum[0].toFixed(1)} cm` : 'none'}</strong></p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
