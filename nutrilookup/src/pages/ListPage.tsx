import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import {
  searchProducts, fetchByBrand, fetchByCategory, fetchByLabel,
  prettyTag, DIET_FILTERS, type SearchResult,
} from '@/lib/api';
import ProductCard from '@/components/ProductCard';

type Mode = 'search' | 'brand' | 'category' | 'diet';

export default function ListPage({ mode }: { mode: Mode }) {
  const params = useParams();
  const raw = params.term ?? params.slug ?? '';
  const term = decodeURIComponent(raw);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setPage(1); }, [term, mode]);

  useEffect(() => {
    setLoading(true);
    const fetcher =
      mode === 'search' ? searchProducts(term, page)
      : mode === 'brand' ? fetchByBrand(term, page)
      : mode === 'diet' ? fetchByLabel(term, page)
      : fetchByCategory(term, page);
    fetcher.then(setResult).catch(() => setResult(null)).finally(() => setLoading(false));
  }, [term, mode, page]);

  const dietLabel = mode === 'diet' ? DIET_FILTERS.find((d) => d.tag === term)?.label : undefined;
  const title =
    mode === 'search' ? `Results for “${term}”`
    : mode === 'brand' ? `Products by ${prettyTag(term)}`
    : mode === 'diet' ? `${dietLabel ?? prettyTag(term)} products`
    : prettyTag(term);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {result && <p className="text-sm text-muted-foreground mt-1">{result.count.toLocaleString()} products found</p>}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 rounded-xl border bg-muted animate-pulse" />)}
        </div>
      ) : !result || result.products.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">No products found. Try a different search.</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 gap-3">
            {result.products.map((p) => <ProductCard key={p.code} p={p} />)}
          </div>
          {result.page_count > 1 && (
            <div className="flex justify-center gap-3 pt-4">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="rounded-full border px-4 py-2 text-sm disabled:opacity-40 hover:bg-muted"
              >
                ← Previous
              </button>
              <span className="py-2 text-sm text-muted-foreground">Page {result.page} of {Math.min(result.page_count, 100)}</span>
              <button
                disabled={page >= Math.min(result.page_count, 100)}
                onClick={() => setPage(page + 1)}
                className="rounded-full border px-4 py-2 text-sm disabled:opacity-40 hover:bg-muted"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
