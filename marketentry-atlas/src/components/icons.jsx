import React from 'react';

function IconBase({ size = 24, children, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function Building2(props) { return <IconBase {...props}><path d="M3 21h18"/><path d="M6 21V5l6-3 6 3v16"/><path d="M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1"/></IconBase>; }
export function Menu(props) { return <IconBase {...props}><path d="M4 6h16M4 12h16M4 18h16"/></IconBase>; }
export function Search(props) { return <IconBase {...props}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></IconBase>; }
export function X(props) { return <IconBase {...props}><path d="M6 6l12 12M18 6 6 18"/></IconBase>; }
export function Moon(props) { return <IconBase {...props}><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></IconBase>; }
export function Sun(props) { return <IconBase {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></IconBase>; }
export function ArrowRight(props) { return <IconBase {...props}><path d="M5 12h14M13 6l6 6-6 6"/></IconBase>; }
export function BriefcaseBusiness(props) { return <IconBase {...props}><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5h8v2M3 12h18M10 12v2h4v-2"/></IconBase>; }
export function ChartNoAxesCombined(props) { return <IconBase {...props}><path d="M3 20h18M6 16l4-5 3 3 5-8"/><path d="M18 6h-4M18 6v4"/></IconBase>; }
export function Database(props) { return <IconBase {...props}><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></IconBase>; }
export function MapPinned(props) { return <IconBase {...props}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></IconBase>; }
export function ShieldCheck(props) { return <IconBase {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></IconBase>; }
export function MapPin(props) { return <MapPinned {...props}/>; }
export function GraduationCap(props) { return <IconBase {...props}><path d="m2 10 10-5 10 5-10 5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5M22 10v6"/></IconBase>; }
export function House(props) { return <IconBase {...props}><path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/></IconBase>; }
export function Users(props) { return <IconBase {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></IconBase>; }
export function BadgeDollarSign(props) { return <IconBase {...props}><circle cx="12" cy="12" r="9"/><path d="M16 8.5c-.8-.8-2-1.5-4-1.5-2.2 0-3.5 1-3.5 2.5 0 4 7.5 1.5 7.5 5.5 0 1.5-1.3 2.5-3.5 2.5-2 0-3.4-.7-4.5-1.8M12 5v14"/></IconBase>; }
export function BarChart3(props) { return <IconBase {...props}><path d="M3 3v18h18M7 16v-4M12 16V8M17 16V5"/></IconBase>; }
export function Plus(props) { return <IconBase {...props}><path d="M12 5v14M5 12h14"/></IconBase>; }
export function ChevronRight(props) { return <IconBase {...props}><path d="m9 18 6-6-6-6"/></IconBase>; }
export function Info(props) { return <IconBase {...props}><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></IconBase>; }
