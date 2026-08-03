import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { searchDrugLabels, type DrugSummary } from '@/lib/api';

export default function SearchPage() {
  const { term } = useParams();
  const [results, setResults] = useState<DrugSummary[] | null>(null);

  useEffect(() => {
    if (!term) return;
    setResults(null);
    searchDrugLabels(term).then(setResults).catch(() => setResults([]));
  }, [term]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Drugs matching “{term}”</h1>
      {!results ? (
        <div className="h-64 rounded-xl bg-muted animate-pulse" />
      ) : results.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">No matches. Try the generic name (e.g. "atorvastatin" instead of "Lipitor").</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {results.map((r, i) => (
            <Link key={i} to={`/drug/${r.slug}`} className="rounded-xl border bg-card p-4 hover:shadow-md hover:border-teal-600/50 transition">
              <p className="font-medium capitalize">{r.brand.toLowerCase()}</p>
              {r.generic && <p className="text-sm text-muted-foreground capitalize">Generic: {r.generic.toLowerCase()}</p>}
              <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                {r.route && <span className="rounded-full bg-muted px-2 py-0.5">{r.route}</span>}
                {r.pharmClass && <span className="rounded-full bg-muted px-2 py-0.5 truncate max-w-48">{r.pharmClass}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
