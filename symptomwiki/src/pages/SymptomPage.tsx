import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getDrugsForSymptom, slugify, type CountResult } from '@/lib/api';

export default function SymptomPage() {
  const { slug } = useParams();
  const name = (slug ?? '').replace(/-/g, ' ');
  const [data, setData] = useState<{ total: number; drugs: CountResult[] } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setData(null); setError(false);
    getDrugsForSymptom(slug).then(setData).catch(() => setError(true));
  }, [slug]);

  const maxCount = data?.drugs[0]?.count ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold capitalize">Drugs most reported with “{name}”</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
          Ranked by the number of FDA adverse-event reports mentioning <strong className="capitalize">{name}</strong>.
          A report means someone suspected a link — it does not prove causation, and common drugs appear higher
          partly because more people take them.
        </p>
      </div>
      {error ? (
        <p className="text-muted-foreground py-12 text-center">No reports found for this term. Try another side effect.</p>
      ) : !data ? (
        <div className="h-96 rounded-xl bg-muted animate-pulse" />
      ) : (
        <div className="space-y-2">
          {data.drugs.map((d) => (
            <Link key={d.term} to={`/drug/${slugify(d.term)}`} className="flex items-center gap-3 group">
              <span className="w-56 truncate text-sm capitalize group-hover:text-teal-600">{d.term.toLowerCase()}</span>
              <div className="flex-1 h-5 rounded bg-muted overflow-hidden">
                <div className="h-full bg-teal-600/70" style={{ width: `${(d.count / maxCount) * 100}%` }} />
              </div>
              <span className="w-20 text-right text-sm font-medium">{d.count.toLocaleString()}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
