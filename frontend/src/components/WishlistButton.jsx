import { Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext.jsx'

export default function WishlistButton({ product, className = '' }) {
  const { has, toggle } = useWishlist()
  const saved = has(product.id)
  return (
    <button type="button" onClick={() => toggle(product)} aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${product.product_name} ${saved ? 'from' : 'to'} your wishlist`} className={`icon-btn rounded-full bg-ink/70 ${saved ? '!text-lime' : ''} ${className}`}>
      <Heart size={18} strokeWidth={1.75} fill={saved ? 'currentColor' : 'none'} aria-hidden />
    </button>
  )
}
