import { Link } from 'react-router';
import { COMMON_SYMPTOMS } from '@/lib/api';

export default function SymptomsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Browse side effects</h1>
        <p className="text-sm text-muted-foreground mt-1">Each page ranks drugs by how often the effect appears in FDA adverse-event reports.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {COMMON_SYMPTOMS.map((s) => (
          <Link key={s} to={`/side-effect/${s}`} className="rounded-xl border bg-card px-4 py-3 text-sm capitalize hover:shadow-md hover:border-teal-600/50 transition">
            {s.replace(/-/g, ' ')}
          </Link>
        ))}
      </div>
    </div>
  );
}
