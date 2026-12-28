import { Star } from 'lucide-react'

export default function Stars({ value, count, className = '' }) {
  return (
    <p className={`flex items-center gap-1.5 text-[13px] text-mute ${className}`}>
      <span className="flex text-lime" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} strokeWidth={1.5} fill={n <= Math.round(value) ? 'currentColor' : 'none'} />)}
      </span>
      <span className="sr-only">Rated </span>{value}<span className="sr-only"> out of 5</span>
      {count !== undefined && <span>({count})</span>}
    </p>
  )
}
