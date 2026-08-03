export function Icon({ children, size=20, ...props }){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>}
export const Search=({size})=><Icon size={size}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></Icon>;
export const Leaf=({size})=><Icon size={size}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 20 2 20 2c0 5.5-2.2 10.2-6.6 12.2"/><path d="M2 21c0-3 1.85-5.36 5.08-6.94C9.2 13 12 12 16 12"/></Icon>;
export const Shield=({size})=><Icon size={size}><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3z"/><path d="m9 12 2 2 4-4"/></Icon>;
export const Factory=({size})=><Icon size={size}><path d="M2 20h20"/><path d="M4 20V10l6 3V9l6 3V4h4v16"/><path d="M7 17h1M11 17h1M15 17h1"/></Icon>;
export const MapPin=({size})=><Icon size={size}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/></Icon>;
export const Database=({size})=><Icon size={size}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/></Icon>;
export const FileText=({size})=><Icon size={size}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></Icon>;
export const Scale=({size})=><Icon size={size}><path d="m16 16 3-8 3 8a5 5 0 0 1-6 0ZM2 16l3-8 3 8a5 5 0 0 1-6 0ZM7 21h10M12 3v18M3 7h18"/></Icon>;
export const ArrowRight=({size})=><Icon size={size}><path d="M5 12h14M13 6l6 6-6 6"/></Icon>;
export const Menu=({size})=><Icon size={size}><path d="M4 6h16M4 12h16M4 18h16"/></Icon>;
export const X=({size})=><Icon size={size}><path d="m18 6-12 12M6 6l12 12"/></Icon>;
export const Sun=({size})=><Icon size={size}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></Icon>;
export const Moon=({size})=><Icon size={size}><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></Icon>;
export const ExternalLink=({size})=><Icon size={size}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></Icon>;
