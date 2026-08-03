import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon } from './Icons';
export default function SearchBox({ initial = '', compact = false }) {
  const [query, setQuery] = useState(initial); const navigate = useNavigate();
  const submit = (event) => { event.preventDefault(); const value = query.trim(); if (value) navigate(`/search?q=${encodeURIComponent(value)}`); else navigate('/search'); };
  return <form className={`search-box ${compact ? 'compact' : ''}`} onSubmit={submit} role="search"><SearchIcon/><label className="sr-only" htmlFor="site-search">Search disaster declarations</label><input id="site-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Disaster number, title, state or county" maxLength="100"/><button type="submit">Search</button></form>;
}
