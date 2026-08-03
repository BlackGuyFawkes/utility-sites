import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from './icons';

export default function SearchBox({ large = false, initial = '', placeholder = 'Search recall number, product, manufacturer, or product code' }) {
  const [query, setQuery] = useState(initial);
  const navigate = useNavigate();
  function submit(event) {
    event.preventDefault();
    const value = query.trim();
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`);
  }
  return (
    <form className={`search-box ${large ? 'search-box-large' : ''}`} onSubmit={submit} role="search">
      <Search size={21} />
      <label className="sr-only" htmlFor={large ? 'main-search' : undefined}>Search medical-device recalls</label>
      <input id={large ? 'main-search' : undefined} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} maxLength={100} />
      <button type="submit">Search recalls</button>
    </form>
  );
}
