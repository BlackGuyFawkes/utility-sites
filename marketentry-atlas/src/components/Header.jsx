import { Building2, Menu, Search, X } from './icons';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const links = [
  ['/markets', 'Markets'],
  ['/industries', 'Industries'],
  ['/compare', 'Compare'],
  ['/methodology', 'Methodology'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" aria-label="MarketEntry Atlas home" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Building2 size={22} /></span>
          <span>MarketEntry Atlas</span>
        </Link>
        <nav id="mobile-navigation" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Primary navigation">
          {links.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
        </nav>
        <div className="header-actions">
          <Link className="icon-button" to="/search" aria-label="Search markets and industries"><Search size={19} /></Link>
          <ThemeToggle />
          <button className="icon-button menu-button" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
