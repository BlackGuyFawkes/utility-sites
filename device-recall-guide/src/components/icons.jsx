export function Icon({ children, size = 20, ...props }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>;
}
export const Search = (props) => <Icon {...props}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></Icon>;
export const Menu = (props) => <Icon {...props}><path d="M4 6h16M4 12h16M4 18h16"/></Icon>;
export const X = (props) => <Icon {...props}><path d="m6 6 12 12M18 6 6 18"/></Icon>;
export const Sun = (props) => <Icon {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></Icon>;
export const Moon = (props) => <Icon {...props}><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></Icon>;
export const ArrowRight = (props) => <Icon {...props}><path d="M5 12h14M13 6l6 6-6 6"/></Icon>;
export const ExternalLink = (props) => <Icon {...props}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></Icon>;
export const AlertTriangle = (props) => <Icon {...props}><path d="m21 19-9-16-9 16h18Z"/><path d="M12 9v4M12 17h.01"/></Icon>;
export const ShieldCheck = (props) => <Icon {...props}><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z"/><path d="m9 12 2 2 4-4"/></Icon>;
export const Database = (props) => <Icon {...props}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/></Icon>;
export const Stethoscope = (props) => <Icon {...props}><path d="M4 3v6a4 4 0 0 0 8 0V3M2 3h4M10 3h4M8 13a6 6 0 0 0 12 0v-1"/><circle cx="20" cy="9" r="2"/></Icon>;
export const Building2 = (props) => <Icon {...props}><path d="M3 21h18M6 21V3h12v18M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/></Icon>;
export const Tag = (props) => <Icon {...props}><path d="M20.6 13.6 11 4H4v7l9.6 9.6a2 2 0 0 0 2.8 0l4.2-4.2a2 2 0 0 0 0-2.8Z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></Icon>;
export const CalendarDays = (props) => <Icon {...props}><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v15H3V6a2 2 0 0 1 2-2Z"/></Icon>;
export const FileText = (props) => <Icon {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16h16V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></Icon>;
export const HeartPulse = (props) => <Icon {...props}><path d="M19 14c1.5-1.5 3-3.4 3-6a5 5 0 0 0-9-3 5 5 0 0 0-9 3c0 6 9 12 9 12s1.4-1 3.1-2.5"/><path d="M3 14h4l2-4 3 8 2-4h7"/></Icon>;
export const ChevronRight = (props) => <Icon {...props}><path d="m9 18 6-6-6-6"/></Icon>;
export const Info = (props) => <Icon {...props}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></Icon>;
export const SlidersHorizontal = (props) => <Icon {...props}><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3"/><path d="M14 2v4M8 10v4M16 18v4"/></Icon>;
export const CheckCircle = (props) => <Icon {...props}><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></Icon>;
export const CircleAlert = (props) => <Icon {...props}><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></Icon>;
export const MapPin = (props) => <Icon {...props}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/></Icon>;
