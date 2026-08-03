import { useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { Search } from './icons';
export default function SearchBox({large=false,initial='',placeholder='Search product, model, brand, UPC, or recall number'}){
  const [query,setQuery]=useState(initial); const navigate=useNavigate();
  function submit(e){e.preventDefault();const q=query.trim();if(q)navigate(`/search?q=${encodeURIComponent(q)}`)}
  return <form className={`search-box ${large?'search-box-large':''}`} onSubmit={submit} role="search"><Search size={21}/><label className="sr-only" htmlFor={large?'main-search':undefined}>Search consumer product recalls</label><input id={large?'main-search':undefined} value={query} onChange={e=>setQuery(e.target.value)} placeholder={placeholder} maxLength={100}/><button type="submit">Search recalls</button></form>;
}
