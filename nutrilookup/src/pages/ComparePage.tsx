import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchProduct, type Product } from '@/lib/api';
import { NutriScoreBadge } from '@/components/ProductCard';

const ROWS: [string, string, string, 'lower' | 'higher' | null][] = [
  ['Calories', 'energy-kcal_100g', 'kcal', 'lower'],
  ['Fat', 'fat_100g', 'g', 'lower'],
  ['Saturated fat', 'saturated-fat_100g', 'g', 'lower'],
  ['Carbohydrates', 'carbohydrates_100g', 'g', null],
  ['Sugars', 'sugars_100g', 'g', 'lower'],
  ['Fiber', 'fiber_100g', 'g', 'higher'],
  ['Protein', 'proteins_100g', 'g', 'higher'],
  ['Salt', 'salt_100g', 'g', 'lower'],
];

function Column({ code, onChange, product }: { code: string; onChange: (v: string) => void; product: Product | null }) {
  return (
    <div className="space-y-3">
      <input
        value={code}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter barcode…"
        className="w-full rounded-lg border bg-muted/50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-600"
      />
      {product ? (
        <div className="text-center space-y-2">
          {product.image_front_url && <img src={product.image_front_url} alt="" className="h-32 w-32 object-cover rounded-xl mx-auto border" />}
          <p className="font-medium">{product.product_name || 'Unnamed'}</p>
          <p className="text-sm text-muted-foreground">{product.brands}</p>
          <NutriScoreBadge grade={product.nutriscore_grade} />
        </div>
      ) : (
        <div className="h-32 rounded-xl border border-dashed flex items-center justify-center text-sm text-muted-foreground">
          {code ? 'Loading / not found…' : 'Enter a barcode above'}
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const a = params.get('a') ?? '';
  const b = params.get('b') ?? '';
  const [pa, setPa] = useState<Product | null>(null);
  const [pb, setPb] = useState<Product | null>(null);

  useEffect(() => { if (/^\d{8,14}$/.test(a)) fetchProduct(a).then(setPa).catch(() => setPa(null)); else setPa(null); }, [a]);
  useEffect(() => { if (/^\d{8,14}$/.test(b)) fetchProduct(b).then(setPb).catch(() => setPb(null)); else setPb(null); }, [b]);

  const both = pa && pb;

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Compare products</h1>
        <p className="text-muted-foreground text-sm">Enter two barcodes — green marks the better value per nutrient.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:gap-10 max-w-3xl mx-auto">
        <Column code={a} product={pa} onChange={(v) => setParams({ a: v, b })} />
        <Column code={b} product={pb} onChange={(v) => setParams({ a, b: v })} />
      </div>

      {both && (
        <table className="w-full max-w-3xl mx-auto border rounded-xl overflow-hidden text-sm">
          <thead>
            <tr className="bg-muted/60">
              <th className="px-4 py-2 text-left">Per 100 g</th>
              <th className="px-4 py-2 text-right max-w-32 truncate">{pa.product_name}</th>
              <th className="px-4 py-2 text-right max-w-32 truncate">{pb.product_name}</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, key, unit, better]) => {
              const va = pa.nutriments?.[key];
              const vb = pb.nutriments?.[key];
              if (typeof va !== 'number' && typeof vb !== 'number') return null;
              const aWins = better && typeof va === 'number' && typeof vb === 'number'
                && (better === 'lower' ? va < vb : va > vb);
              const bWins = better && typeof va === 'number' && typeof vb === 'number' && !aWins && va !== vb;
              return (
                <tr key={key} className="border-b last:border-0 odd:bg-muted/40">
                  <td className="px-4 py-2.5">{label}</td>
                  <td className={`px-4 py-2.5 text-right font-medium rounded ${aWins ? 'text-green-600' : ''}`}>
                    {typeof va === 'number' ? `${va.toFixed(1)} ${unit}` : '—'} {aWins && '✓'}
                  </td>
                  <td className={`px-4 py-2.5 text-right font-medium ${bWins ? 'text-green-600' : ''}`}>
                    {typeof vb === 'number' ? `${vb.toFixed(1)} ${unit}` : '—'} {bWins && '✓'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
