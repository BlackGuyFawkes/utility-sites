import { useEffect, useState } from 'react';
import { Moon, Sun } from './icons';
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme); }, [theme]);
  const next = theme === 'dark' ? 'light' : 'dark';
  return <button className="icon-button" type="button" onClick={() => setTheme(next)} aria-label={`Use ${next} mode`}>{theme === 'dark' ? <Sun /> : <Moon />}</button>;
}
