export default function Badge({ badge, className = '' }) {
  if (!badge) return null
  return (
    <span className={`rounded-full border bg-ink/70 px-3 py-1 text-xs font-medium leading-none ${badge === 'Sale' ? 'border-lime text-lime' : 'border-white/50 text-white'} ${className}`}>{badge}</span>
  )
}
