import { Link } from 'react-router';
import type { Product } from '@/lib/api';

const scoreColors: Record<string, string> = {
  a: 'bg-green-600', b: 'bg-lime-500', c: 'bg-yellow-400', d: 'bg-orange-500', e: 'bg-red-600',
};

export function NutriScoreBadge({ grade }: { grade?: string }) {
  if (!grade || !scoreColors[grade]) return null;
  return (
    <span className={`inline-flex items-center justify-center h-6 w-6 rounded font-bold text-white text-xs uppercase ${scoreColors[grade]}`}>
      {grade}
    </span>
  );
}

export default function ProductCard({ p }: { p: Product }) {
  const kcal = p.nutriments?.['energy-kcal_100g'];
  return (
    <Link
      to={`/product/${p.code}`}
      className="rounded-xl border bg-card p-4 flex gap-3 hover:shadow-md hover:border-green-600/50 transition"
    >
      {p.image_front_url ? (
        <img src={p.image_front_url} alt={p.product_name ?? ''} className="h-20 w-20 rounded-lg object-cover bg-muted shrink-0" loading="lazy" />
      ) : (
        <div className="h-20 w-20 rounded-lg bg-muted shrink-0 flex items-center justify-center text-2xl">🥫</div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium truncate">{p.product_name || 'Unnamed product'}</p>
        {p.brands && <p className="text-sm text-muted-foreground truncate">{p.brands}</p>}
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          <NutriScoreBadge grade={p.nutriscore_grade} />
          {typeof kcal === 'number' && <span>{Math.round(kcal)} kcal/100g</span>}
          {p.nova_group && <span>NOVA {p.nova_group}</span>}
        </div>
      </div>
    </Link>
  );
}
