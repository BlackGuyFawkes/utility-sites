import { ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router'

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
      <Link to="/" className="flex items-center gap-1 hover:text-amber-700"><Home className="size-4" />Home</Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-2">
          <ChevronRight className="size-4" />
          {item.href ? <Link className="hover:text-amber-700" to={item.href}>{item.label}</Link> : <span className="text-slate-800 dark:text-slate-200">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}
