import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import Badge from './Badge.jsx'
import Price from './Price.jsx'
import SizePicker from './SizePicker.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { image, jerseyLine } from '../services/format.js'

export default function ProductCard({ product }) {
  const [size, setSize] = useState(null)
  const [busy, setBusy] = useState(false)
  const { add } = useCart()
  const toast = useToast()
  const url = `/product/${product.id}`

  const quickAdd = async () => {
    setBusy(true)
    try {
      await add({ product_id: product.id, size, quantity: 1 })
      toast.success(`${product.club_name}, size ${size}, is in your cart.`, <Link className="link" to="/cart">View cart</Link>)
      setSize(null)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="group flex flex-col border border-line bg-[#0C0E0E] transition-colors duration-300 hover:border-faint">
      <Link to={url} className="relative block overflow-hidden" tabIndex={-1} aria-hidden>
        <Badge badge={product.stock ? product.badge : 'Sold out'} className="absolute left-3 top-3 z-10" />
        <img src={image(product.main_image)} alt="" loading="lazy" width="960" height="960" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      </Link>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
        <h3 className="font-semibold"><Link to={url} className="hover:text-lime">{product.club_name}</Link></h3>
        <p className="text-[13px] text-mute">{jerseyLine(product)}</p>
        <div className="mt-3"><SizePicker small sizes={product.sizes} value={size} onChange={setSize} label={`${product.product_name} size`} /></div>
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
