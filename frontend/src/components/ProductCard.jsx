import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import Badge from './Badge.jsx'
import Price from './Price.jsx'
import SizePicker from './SizePicker.jsx'
import Stars from './Stars.jsx'
import WishlistButton from './WishlistButton.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { image, productLine, productTitle } from '../services/format.js'

export default function ProductCard({ product }) {
  const [size, setSize] = useState(null)
  const [busy, setBusy] = useState(false)
  const { add } = useCart()
  const toast = useToast()
  const url = `/product/${product.id}`
  // Products with several colors or a long list of sizes are chosen on their own page.
  const quick = product.colors.length <= 1 && product.sizes.length <= 6 && product.sizes[0]?.size !== 'One size'

  const quickAdd = async () => {
    setBusy(true)
    try {
      await add({ product_id: product.id, color: product.colors[0] || '', size, quantity: 1 })
      toast.success(`${productTitle(product)}, size ${size}, is in your cart.`, <Link className="link" to="/cart">View cart</Link>)
      setSize(null)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="group relative flex flex-col border border-line bg-tile transition-colors duration-300 hover:border-faint">
      <Link to={url} className="relative block overflow-hidden" tabIndex={-1} aria-hidden>
        <Badge badge={product.stock ? product.badge : 'Sold out'} className="absolute left-3 top-3 z-10" />
        <img src={image(product.main_image)} alt="" loading="lazy" width="960" height="960" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      </Link>
      <WishlistButton product={product} className="absolute right-2 top-2 z-10" />
      <div className="flex flex-1 flex-col px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
        <h3 className="font-semibold"><Link to={url} className="hover:text-lime">{productTitle(product)}</Link></h3>
        <p className="text-[13px] text-mute">{productLine(product)}</p>
        {product.review_count > 0 && <Stars value={product.rating} count={product.review_count} className="mt-1" />}
        <div className="mt-3">
          {quick ? <SizePicker small sizes={product.sizes} value={size} onChange={setSize} label={`${product.product_name} size`} /> : (
            <p className="text-[13px] text-faint">{[product.colors.length > 1 && `${product.colors.length} colors`, product.sizes.length > 1 ? `${product.sizes[0].size} to ${product.sizes.at(-1).size}` : product.sizes[0]?.size].filter(Boolean).join(', ')}</p>
          )}
        </div>
        <div className="mt-auto flex min-h-[52px] items-end justify-between gap-2 pt-3">
          <Price product={product} />
          {size ? (
            <button onClick={quickAdd} disabled={busy} className="btn-lime btn-sm !gap-1.5 !px-2.5" aria-label={`Add ${product.product_name}, size ${size}, to cart`}><ShoppingBag size={15} aria-hidden /> Add</button>
          ) : (
            <Link to={url} aria-label={`View ${product.product_name}`} className="flex h-9 w-9 items-center justify-end text-white transition-colors hover:text-lime"><ArrowRight size={18} strokeWidth={1.5} className="transition-transform group-hover:translate-x-0.5" /></Link>
          )}
        </div>
      </div>
    </article>
  )
}
