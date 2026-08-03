import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon } from './Icons';

export default function SearchBox({ initialValue = '', compact = false, label = 'Search by college name' }) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();
  const submit = (event) => {
    event.preventDefault();
    const query = value.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  };
  return (
    <form className={compact ? 'search-box compact' : 'search-box'} onSubmit={submit} role="search">
      <label className="sr-only" htmlFor={compact ? 'site-search-compact' : 'site-search'}>{label}</label>
      <span className="search-icon"><SearchIcon/></span>
      <input id={compact ? 'site-search-compact' : 'site-search'} value={value} onChange={(event) => setValue(event.target.value)} placeholder="Try “Georgia Tech” or “University of Texas”" autoComplete="off" />
      <button type="submit">Search</button>
    </form>
  );
}
