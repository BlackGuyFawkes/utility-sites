import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTheme } from '../lib/theme.jsx';
import { PAGES } from '../lib/siteConfig.js';

const navItems = Object.values(PAGES).filter((p) => p.inNav);

export default function Header() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  // Close the mobile menu on Escape, and reset it when resizing up to desktop.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth > 720 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="container">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" className="brand-mark" width="30" height="30" aria-hidden="true" />
          StatementIQ
        </Link>

        <nav className="nav" aria-label="Primary">
          <div className={`nav-links ${open ? 'open' : ''}`}>
            {navItems.map((p) => (
              <NavLink
                key={p.path}
                to={p.path}
                end={p.path === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                {p.navLabel}
              </NavLink>
            ))}
          </div>

          <button
            className="theme-toggle"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title="Toggle theme"
          >
            {theme === 'dark' ? '\u2600' : '\u263D'}
          </button>

          <button
            className="nav-toggle"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
          >
            {open ? '\u2715' : '\u2630'}
          </button>
        </nav>
      </div>
    </header>
  );
}
