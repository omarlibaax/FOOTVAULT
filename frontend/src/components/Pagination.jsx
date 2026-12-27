import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, pages, onChange }) {
  if (pages < 2) return null
  const near = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
  return (
    <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-1">
      <button className="icon-btn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button>
      {near.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && n - near[i - 1] > 1 && <span className="px-1 text-faint">…</span>}
          <button onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} className={`h-10 min-w-10 border text-sm font-medium transition-colors ${n === page ? 'border-lime text-lime' : 'border-transparent text-mute hover:text-white'}`}>{n}</button>
        </span>
      ))}
      <button className="icon-btn" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={18} /></button>
    </nav>
  )
}
