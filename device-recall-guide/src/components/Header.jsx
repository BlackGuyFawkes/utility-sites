import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { FileText, Menu, X } from './icons';

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" onClick={close}>
          <span className="brand-mark"><FileText size={22} /></span>
          <span>DeviceRecall Guide</span>
        </Link>
        <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Primary navigation">
          <NavLink to="/recalls" onClick={close}>Recalls</NavLink>
          <NavLink to="/manufacturers" onClick={close}>Manufacturers</NavLink>
          <NavLink to="/product-codes" onClick={close}>Product codes</NavLink>
          <NavLink to="/specialties" onClick={close}>Specialties</NavLink>
          <NavLink to="/methodology" onClick={close}>Methodology</NavLink>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <button className="icon-button menu-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}
