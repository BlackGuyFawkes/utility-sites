import { Search } from './icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SearchBox({ initialValue = '', large = false }) {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();
  function submit(event) {
    event.preventDefault();
    const value = query.trim();
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`);
  }
  const id = large ? 'hero-search' : 'site-search';
  return (
    <form className={large ? 'search-box search-box-large' : 'search-box'} onSubmit={submit} role="search">
      <Search size={20} aria-hidden="true" />
      <label className="sr-only" htmlFor={id}>Search by city, county, state or industry</label>
      <input id={id} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="City, county, state, or industry" autoComplete="off" />
      <button type="submit">Search</button>
    </form>
  );
}
