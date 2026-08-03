import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CloseIcon, LogoMark, MenuIcon, MoonIcon, SunIcon } from './Icons';
import { SITE } from '../config/site';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'system');
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    apply(); media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
  const toggleTheme = () => {
    const next = (document.documentElement.dataset.theme || 'light') === 'dark' ? 'light' : 'dark';
    setTheme(next); localStorage.setItem('theme', next);
  };
  const close = () => setOpen(false);
  return <header className="site-header"><div className="container header-inner">
    <Link className="brand" to="/" onClick={close} aria-label={`${SITE.name} home`}><LogoMark/><span><strong>DisasterHistory</strong><small>Atlas</small></span></Link>
    <nav id="main-nav" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Primary navigation">
      <NavLink to="/disasters" onClick={close}>Disasters</NavLink>
      <NavLink to="/states" onClick={close}>States</NavLink>
      <NavLink to="/counties" onClick={close}>Counties</NavLink>
      <NavLink to="/hazards" onClick={close}>Hazards</NavLink>
      <NavLink to="/years" onClick={close}>Years</NavLink>
      <NavLink to="/methodology" onClick={close}>Methodology</NavLink>
    </nav>
    <div className="header-actions">
      <button className="icon-button" onClick={toggleTheme} aria-label="Toggle dark and light mode"><span className="theme-light"><MoonIcon/></span><span className="theme-dark"><SunIcon/></span></button>
      <button className="icon-button mobile-menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="main-nav" aria-label="Toggle menu">{open ? <CloseIcon/> : <MenuIcon/>}</button>
    </div>
  </div></header>;
}
