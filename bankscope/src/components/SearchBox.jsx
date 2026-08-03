import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon } from './Icons';
export default function SearchBox({ initial = '', compact = false }) {
  const [query, setQuery] = useState(initial); const navigate = useNavigate();
  const submit = (event) => { event.preventDefault(); const q = query.trim(); if (q) navigate(`/search?q=${encodeURIComponent(q)}`); };
  return <form className={compact ? 'search-box compact' : 'search-box'} onSubmit={submit} role="search"><label className="sr-only" htmlFor={compact ? 'bank-search-compact' : 'bank-search'}>Search by bank name or FDIC certificate number</label><SearchIcon/><input id={compact ? 'bank-search-compact' : 'bank-search'} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Bank name or FDIC certificate number" autoComplete="off"/><button type="submit">Search banks</button></form>;
}
