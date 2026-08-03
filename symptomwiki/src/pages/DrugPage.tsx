import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  getDrugLabel, getDrugSideEffects, getDrugReportsByYear, searchRecalls, slugify,
  type DrugLabel, type CountResult, type Recall,
} from '@/lib/api';
import { AlertOctagon } from 'lucide-react';

function Section({ title, text }: { title: string; text?: string[] }) {
  if (!text?.length) return null;
  const clean = text.join(' ').slice(0, 1500);
  return (
    <section>
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{clean}{text.join(' ').length > 1500 ? '…' : ''}</p>
    </section>
  );
}

export default function DrugPage() {
  const { slug } = useParams();
  const [label, setLabel] = useState<DrugLabel | null>(null);
  const [effects, setEffects] = useState<{ total: number; effects: CountResult[] } | null>(null);
  const [years, setYears] = useState<CountResult[]>([]);
  const [recalls, setRecalls] = useState<Recall[]>([]);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLabel(null); setEffects(null); setYears([]); setRecalls([]); setMissing(false);
    getDrugLabel(slug).then((l) => { setLabel(l); if (!l) setMissing(true); }).catch(() => setMissing(true));
    getDrugSideEffects(slug).then(setEffects).catch(() => setEffects({ total: 0, effects: [] }));
    getDrugReportsByYear(slug).then(setYears).catch(() => {});
    searchRecalls(slug.replace(/-/g, ' '), 5).then(setRecalls).catch(() => {});
  }, [slug]);

  if (missing)
    return (
      <div className="text-center py-16 space-y-3">
        <h1 className="text-2xl font-bold capitalize">No FDA data found for “{slug?.replace(/-/g, ' ')}”</h1>
        <p className="text-muted-foreground">Check the spelling, or try the generic name instead of the brand name.</p>
        <Link to="/" className="text-teal-600 underline">Back home</Link>
      </div>
    );
  if (!label) return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;

  const brand = label.openfda.brand_name?.[0] ?? slug!.replace(/-/g, ' ');
  const maxCount = effects?.effects[0]?.count ?? 1;
  const totalReports = years.reduce((s, y) => s + y.count, 0);
  const maxYear = Math.max(...years.map((y) => y.count), 1);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold capitalize">{brand}</h1>
        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          {label.openfda.generic_name?.[0] && label.openfda.generic_name[0].toLowerCase() !== brand.toLowerCase() && (
            <span className="rounded-full border px-3 py-1 capitalize">Generic: {label.openfda.generic_name[0]}</span>
          )}
          {label.openfda.pharm_class_epc?.[0] && <span className="rounded-full border px-3 py-1">{label.openfda.pharm_class_epc[0]}</span>}
          {label.openfda.route?.[0] && <span className="rounded-full border px-3 py-1">{label.openfda.route[0]}</span>}
          {label.openfda.manufacturer_name?.[0] && <span className="rounded-full border px-3 py-1">{label.openfda.manufacturer_name[0]}</span>}
        </div>
      </div>

      {label.boxed_warning && (
        <div className="rounded-xl border-2 border-red-500 bg-red-50 dark:bg-red-950/30 p-4 flex gap-3">
          <AlertOctagon className="h-6 w-6 text-red-600 shrink-0" />
          <div>
            <p className="font-semibold text-red-700 dark:text-red-400">FDA boxed warning</p>
            <p className="text-sm text-muted-foreground">{label.boxed_warning.join(' ').slice(0, 800)}</p>
          </div>
        </div>
      )}

      <section>
        <h2 className="text-xl font-semibold mb-1">Most-reported side effects</h2>
        <p className="text-sm text-muted-foreground mb-4">
          From FDA adverse-event reports mentioning {brand.toLowerCase()}. These are suspected, unverified reports.
        </p>
        {effects === null ? (
          <div className="h-64 rounded-xl bg-muted animate-pulse" />
        ) : effects.effects.length === 0 ? (
          <p className="text-sm text-muted-foreground">No adverse-event reports found under this name.</p>
        ) : (
          <div className="space-y-2">
            {effects.effects.map((e) => (
              <Link
                key={e.term}
                to={`/side-effect/${slugify(e.term)}`}
                className="flex items-center gap-3 group"
              >
                <span className="w-48 truncate text-sm capitalize group-hover:text-teal-600">{e.term.toLowerCase()}</span>
                <div className="flex-1 h-5 rounded bg-muted overflow-hidden">
                  <div className="h-full bg-teal-600/70" style={{ width: `${(e.count / maxCount) * 100}%` }} />
                </div>
                <span className="w-20 text-right text-sm font-medium">{e.count.toLocaleString()}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {years.length > 1 && (
        <section>
          <h2 className="text-xl font-semibold mb-1">Reports per year</h2>
          <p className="text-sm text-muted-foreground mb-4">{totalReports.toLocaleString()} total adverse-event reports in FAERS.</p>
          <div className="flex items-end gap-1 h-40">
            {years.slice(-15).map((y) => (
              <div key={y.term} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-muted-foreground">{y.count >= 1000 ? `${(y.count / 1000).toFixed(1)}k` : y.count}</span>
                <div className="w-full bg-teal-600/70 rounded-t" style={{ height: `${(y.count / maxYear) * 100}%` }} />
                <span className="text-[10px] text-muted-foreground">{y.term}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {recalls.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Recalls mentioning this drug</h2>
          <div className="space-y-3">
            {recalls.map((r, i) => (
              <div key={i} className="rounded-xl border p-4 text-sm space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.classification === 'Class I' ? 'bg-red-500/10 text-red-600' : r.classification === 'Class II' ? 'bg-amber-500/10 text-amber-600' : 'bg-muted'}`}>{r.classification}</span>
                  <span className="text-xs text-muted-foreground">{r.recall_initiation_date?.replace(/(\d{4})(\d{2})(\d{2})/, '$3/$2/$1')}</span>
                  <span className="font-medium">{r.recalling_firm}</span>
                </div>
                <p className="text-muted-foreground">{r.reason_for_recall}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Section title="Indications & usage (official label)" text={label.indications_and_usage} />
      <Section title="Warnings (official label)" text={label.warnings} />
      <Section title="Adverse reactions (official label)" text={label.adverse_reactions} />
      <Section title="Drug interactions (official label)" text={label.drug_interactions} />
    </div>
  );
}
