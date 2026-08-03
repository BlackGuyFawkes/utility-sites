import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchByCategory, POPULAR_CATEGORIES, DIET_FILTERS, prettyTag, type Product } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { Flame, Leaf, Scale, Search } from 'lucide-react';

export default function Home() {
  const [popular, setPopular] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchByCategory('breakfast-cereals')
      .then((r) => setPopular(r.products.slice(0, 8)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-12">
      <section className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold tracking-tight">
          Look up the nutrition of <span className="text-green-600">any product</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Search millions of packaged foods by name or barcode. Nutrition facts, Nutri-Score, allergens,
          ingredients and diet compatibility — instantly, for the US and Canada.
        </p>
        <div className="flex justify-center gap-6 pt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Search className="h-4 w-4 text-green-600" /> Barcode lookup</span>
          <span className="flex items-center gap-1"><Scale className="h-4 w-4 text-green-600" /> Product compare</span>
          <span className="flex items-center gap-1"><Leaf className="h-4 w-4 text-green-600" /> Diet filters</span>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Browse by category</h2>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CATEGORIES.map((c) => (
            <Link
              key={c}
              to={`/category/${c}`}
              className="rounded-full border px-4 py-2 text-sm hover:bg-green-600 hover:text-white hover:border-green-600 transition"
            >
              {prettyTag(c)}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Leaf className="h-5 w-5 text-green-600" /> Browse by diet
        </h2>
        <div className="flex flex-wrap gap-2">
          {DIET_FILTERS.map((d) => (
            <Link
              key={d.tag}
              to={`/diet/${encodeURIComponent(d.tag)}`}
              className="rounded-full border px-4 py-2 text-sm hover:bg-green-600 hover:text-white hover:border-green-600 transition"
            >
              {d.label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" /> Popular right now
        </h2>
        {loading ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-xl border bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {popular.map((p) => <ProductCard key={p.code} p={p} />)}
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-muted/40 p-6 text-center space-y-3">
        <h2 className="text-lg font-semibold">Compare two products</h2>
        <p className="text-sm text-muted-foreground">Pick any two barcodes and see nutrition side by side.</p>
        <Link to="/compare" className="inline-block rounded-full bg-green-600 text-white px-6 py-2 text-sm font-medium hover:bg-green-700">
          Open the compare tool
        </Link>
      </section>
    </div>
  );
}
