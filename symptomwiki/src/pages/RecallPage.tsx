import { useEffect, useState } from 'react';
import { getRecentRecalls, type Recall } from '@/lib/api';

const badge = (c: string) =>
  c === 'Class I' ? 'bg-red-500/10 text-red-600'
  : c === 'Class II' ? 'bg-amber-500/10 text-amber-600'
  : 'bg-muted text-muted-foreground';

export default function RecallPage() {
  const [recalls, setRecalls] = useState<Recall[] | null>(null);

  useEffect(() => {
    getRecentRecalls(40).then(setRecalls).catch(() => setRecalls([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Latest FDA drug recalls</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Class I = serious health risk · Class II = temporary/reversible risk · Class III = unlikely to cause harm.
        </p>
      </div>
      {!recalls ? (
        <div className="h-96 rounded-xl bg-muted animate-pulse" />
      ) : recalls.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">Couldn't load recalls right now.</p>
      ) : (
        <div className="space-y-3">
          {recalls.map((r, i) => (
            <div key={i} className="rounded-xl border p-4 text-sm space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge(r.classification)}`}>{r.classification}</span>
                <span className="text-xs text-muted-foreground">{r.recall_initiation_date?.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3')}</span>
                <span className="font-medium">{r.recalling_firm}</span>
              </div>
              <p className="text-muted-foreground line-clamp-2">{r.product_description}</p>
              <p className="text-xs"><span className="font-medium">Reason:</span> {r.reason_for_recall}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
