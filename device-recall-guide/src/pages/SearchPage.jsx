import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import RecallCard from '../components/RecallCard';
import SearchBox from '../components/SearchBox';
import Seo from '../components/Seo';
import { searchRecalls } from '../lib/api';

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    if (!query) { setData({ items: [] }); return undefined; }
    setData(null);
    searchRecalls(query, { limit: 30 }).then((result) => { if (active) setData(result); });
    return () => { active = false; };
  }, [query]);
  return (
    <section className="container section">
      <Seo title={query ? `Search results for ${query}` : 'Search device recalls'} description="Search FDA medical-device recall reports by product, manufacturer, product code, or recall number." path={`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`} noindex />
      <div className="page-heading"><span className="eyebrow">Recall search</span><h1>{query ? `Results for “${query}”` : 'Search FDA device recalls'}</h1><p>Search terms are matched against several public record fields. Confirm identifiers in the official FDA source.</p></div>
      <SearchBox large initial={query} />
      {!data ? <Loading /> : (
        <>
          {data.preview && <DataNotice preview>Live data was unavailable, so only fictional interface samples are shown.</DataNotice>}
          {data.items?.length ? <div className="recall-grid search-grid">{data.items.map((recall, index) => <RecallCard recall={recall} key={`${recall.recallNumber}-${index}`} />)}</div> : query ? <div className="empty-state"><p>No matching records were found. Try the recall number, manufacturer name, a shorter product phrase, or the three-letter product code.</p></div> : null}
        </>
      )}
    </section>
  );
}
