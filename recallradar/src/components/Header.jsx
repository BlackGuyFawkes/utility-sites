import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { Menu, ShieldCheck, X } from './icons';
export default function Header() {
  const [open, setOpen] = useState(false); const close = () => setOpen(false);
  return <header className="site-header"><div className="container header-inner">
    <Link className="brand" to="/" onClick={close}><span className="brand-mark"><ShieldCheck size={22}/></span><span>RecallRadar Home</span></Link>
    <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Primary navigation">
      <NavLink to="/recalls" onClick={close}>Recalls</NavLink><NavLink to="/categories" onClick={close}>Categories</NavLink><NavLink to="/brands" onClick={close}>Brands</NavLink><NavLink to="/hazards" onClick={close}>Hazards</NavLink><NavLink to="/methodology" onClick={close}>Methodology</NavLink>
    </nav>
    <div className="header-actions"><ThemeToggle/><button className="icon-button menu-button" type="button" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
  </div></header>;
}
