import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { fetchProduct, prettyTag, slugify, type Product } from '@/lib/api';
import { NutriScoreBadge } from '@/components/ProductCard';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

const NUTRI_ROWS: [string, keyof Product['nutriments'], string][] = [
  ['Energy', 'energy-kcal_100g', 'kcal'],
  ['Fat', 'fat_100g', 'g'],
  ['  of which saturated', 'saturated-fat_100g', 'g'],
  ['Carbohydrates', 'carbohydrates_100g', 'g'],
  ['  of which sugars', 'sugars_100g', 'g'],
  ['Fiber', 'fiber_100g', 'g'],
  ['Protein', 'proteins_100g', 'g'],
  ['Salt', 'salt_100g', 'g'],
];

const novaLabels: Record<number, string> = {
  1: 'NOVA 1 — Unprocessed or minimally processed',
  2: 'NOVA 2 — Processed culinary ingredient',
  3: 'NOVA 3 — Processed food',
  4: 'NOVA 4 — Ultra-processed food',
};

export default function ProductPage() {
  const { barcode } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'missing' | 'error'>('loading');

  useEffect(() => {
    if (!barcode) return;
    setState('loading');
    fetchProduct(barcode)
      .then((p) => { setProduct(p); setState(p ? 'ok' : 'missing'); })
      .catch(() => setState('error'));
  }, [barcode]);

  if (state === 'loading') return <div className="h-96 rounded-2xl border bg-muted animate-pulse" />;
  if (state !== 'ok' || !product)
    return (
      <div className="text-center py-16 space-y-4">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <p className="text-muted-foreground">No data for barcode {barcode}. Try a name search instead.</p>
        <Link to="/" className="inline-flex items-center gap-1 text-green-600 underline"><ArrowLeft className="h-4 w-4" /> Back to search</Link>
      </div>
    );

  const allergens = (product.allergens_tags ?? []).map(prettyTag);
  const categories = (product.categories_tags ?? []).slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6">
        {product.image_front_url && (
          <img src={product.image_front_url} alt={product.product_name ?? ''} className="h-64 w-64 rounded-2xl object-cover border bg-muted mx-auto md:mx-0" />
        )}
        <div className="space-y-3 flex-1">
          <h1 className="text-3xl font-bold">{product.product_name || 'Unnamed product'}</h1>
          {product.brands && (
            <p className="text-muted-foreground">
              by{' '}
              <Link className="text-green-600 underline" to={`/brand/${slugify(product.brands.split(',')[0].trim())}`}>
                {product.brands}
              </Link>
              {product.quantity ? ` · ${product.quantity}` : ''}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-sm">Nutri-Score <NutriScoreBadge grade={product.nutriscore_grade} /></span>
            {product.nova_group && <span className="rounded-full border px-3 py-1 text-xs">{novaLabels[product.nova_group]}</span>}
            {product.serving_size && <span className="rounded-full border px-3 py-1 text-xs">Serving: {product.serving_size}</span>}
          </div>
          <p className="text-xs text-muted-foreground">Barcode: {product.code}</p>
        </div>
      </div>

      {allergens.length > 0 && (
        <div className="rounded-xl border border-orange-400/50 bg-orange-50 dark:bg-orange-950/30 p-4 flex gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 shrink-0" />
          <div>
            <p className="font-medium">Contains allergens</p>
            <p className="text-sm text-muted-foreground">{allergens.join(', ')}</p>
          </div>
        </div>
      )}

      <section>
        <h2 className="text-xl font-semibold mb-3">Nutrition facts <span className="text-sm font-normal text-muted-foreground">(per 100 g / 100 ml)</span></h2>
        <table className="w-full border rounded-xl overflow-hidden text-sm">
          <tbody>
            {NUTRI_ROWS.map(([label, key, unit]) => {
              const v = product.nutriments?.[key as string];
              if (typeof v !== 'number') return null;
              return (
                <tr key={key as string} className="border-b last:border-0 odd:bg-muted/40">
                  <td className="px-4 py-2.5">{label}</td>
                  <td className="px-4 py-2.5 text-right font-medium">{v.toFixed(1)} {unit}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {product.ingredients_text && (
        <section>
          <h2 className="text-xl font-semibold mb-2">Ingredients</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{product.ingredients_text}</p>
        </section>
      )}

      {categories.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-3">Categories</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const slug = c.replace(/^[a-z]{2}:/, '');
              return (
                <Link key={c} to={`/category/${slug}`} className="rounded-full border px-3 py-1.5 text-sm hover:bg-green-600 hover:text-white transition">
                  {prettyTag(c)}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <Link to={`/compare?a=${product.code}`} className="inline-block rounded-full bg-green-600 text-white px-6 py-2 text-sm font-medium hover:bg-green-700">
        Compare with another product →
      </Link>
    </div>
  );
}
