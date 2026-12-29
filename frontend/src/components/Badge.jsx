const STYLE = {
  sale: 'border-lime bg-lime text-ink',
  plain: 'border-white/50 bg-ink/70 text-white',
  best: 'border-lime bg-ink/70 text-lime',
}
const kind = (badge) => (badge.startsWith('-') ? 'sale' : badge === 'Bestseller' ? 'best' : 'plain')

/** A product's badges side by side: its discount, New, Bestseller, or only "Sold out". */
export default function Badges({ product, className = '' }) {
  const badges = product.stock ? product.badges : ['Sold out']
  if (!badges.length) return null
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {badges.map((badge) => (
        <span key={badge} className={`rounded-full border px-3 py-1 text-xs font-semibold leading-none ${STYLE[kind(badge)]}`}>{badge.startsWith('-') && <span className="sr-only">Discount </span>}{badge}</span>
      ))}
    </div>
  )
}
