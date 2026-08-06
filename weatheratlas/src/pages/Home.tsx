import { Link } from 'react-router';
import { FEATURED_CITIES } from '@/lib/api';
import { CalendarDays, CloudSun, History, Thermometer } from 'lucide-react';
import LatestUpdates from '../components/LatestUpdates';

export default function Home() {
  return (
    <div className="space-y-12">
      <LatestUpdates />
      <section className="text-center space-y-4 py-10">
        <h1 className="text-4xl font-bold tracking-tight">
          Weather & climate for <span className="text-sky-500">every place on Earth</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Live forecasts, 7-day outlooks, monthly climate averages and day-by-day weather history
          back to 1940 — for over 100,000 cities and towns.
        </p>
        <div className="flex flex-wrap justify-center gap-6 pt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><CloudSun className="h-4 w-4 text-sky-500" /> 7-day forecast</span>
          <span className="flex items-center gap-1"><CalendarDays className="h-4 w-4 text-sky-500" /> Monthly climate</span>
          <span className="flex items-center gap-1"><History className="h-4 w-4 text-sky-500" /> History since 1940</span>
          <span className="flex items-center gap-1"><Thermometer className="h-4 w-4 text-sky-500" /> °C / °F</span>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Featured cities</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {FEATURED_CITIES.map((c) => (
            <Link
              key={c.name}
              to={`/weather/${encodeURIComponent(c.name.toLowerCase())}?lat=${c.lat}&lon=${c.lon}`}
              className="rounded-xl border bg-card px-4 py-3 hover:shadow-md hover:border-sky-500/50 transition text-sm font-medium"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        {[
          { t: 'Plan a trip', d: 'Check monthly averages — temperature, rain days and snowfall — before you book.', i: CalendarDays },
          { t: 'Look up any date', d: 'What was the weather on your birthday in 1995? Day-by-day history back to 1940.', i: History },
          { t: 'This week ahead', d: 'Hourly temperatures, precipitation odds, sunrise and sunset for the next 7 days.', i: CloudSun },
        ].map(({ t, d, i: I }) => (
          <div key={t} className="rounded-2xl border bg-muted/40 p-6 space-y-2">
            <I className="h-6 w-6 text-sky-500" />
            <h3 className="font-semibold">{t}</h3>
            <p className="text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
