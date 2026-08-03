import { Search } from 'lucide-react';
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

  return (
    <form className={large ? 'search-box search-box-large' : 'search-box'} onSubmit={submit} role="search">
      <Search size={20} aria-hidden="true" />
      <label className="sr-only" htmlFor={large ? 'hero-search' : 'site-search'}>Search by company name, ticker, or CIK</label>
      <input
        id={large ? 'hero-search' : 'site-search'}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Company, ticker, or CIK"
        autoComplete="off"
      />
      <button type="submit">Search</button>
    </form>
  );
}
