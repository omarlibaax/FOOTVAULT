import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import Badge from '../components/Badge.jsx'
import Price from '../components/Price.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import SizePicker from '../components/SizePicker.jsx'
import { LoadError, Loading, Message } from '../components/States.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useTitle } from '../hooks/useTitle.js'
import { productApi } from '../services/api.js'
import { image } from '../services/format.js'

export default function ProductDetails() {
  const { id } = useParams()
  const { data, error, reload } = useFetch(() => productApi.show(id), [id])
  const [photo, setPhoto] = useState(0)
  const [size, setSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [needSize, setNeedSize] = useState(false)
  const [busy, setBusy] = useState(false)
  const { add } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const product = data?.product
  useTitle(product?.product_name)

  useEffect(() => { setPhoto(0); setSize(null); setQuantity(1); setNeedSize(false) }, [id])

  if (error?.status === 404 || error?.status === 422) {
    return <Message title="We could not find that jersey" text="It may have been removed from the shop."><Link className="btn-lime" to="/shop">See all jerseys</Link></Message>
  }
  if (error) return <LoadError error={error} retry={reload} />
  if (!product || String(product.id) !== id) return <Loading />

  const photos = [product.main_image, ...product.images]
  const stock = product.sizes.find((s) => s.size === size)?.stock ?? 0

  const addToCart = async (buyNow) => {
    if (!size) { setNeedSize(true); return }
    setBusy(true)
    try {
      await add({ product_id: product.id, size, quantity })
      if (buyNow) navigate('/checkout')
      else toast.success(`${product.product_name}, size ${size}, is in your cart.`, <Link className="link" to="/cart">View cart</Link>)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  let stockText = 'Choose a size to see what is in stock.'
  if (!product.stock) stockText = 'Sold out in every size.'
  else if (size) stockText = stock <= 5 ? `Only ${stock} left in size ${size}.` : `${stock} in stock in size ${size}.`

  return (
    <div className="wrap py-6 md:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 text-[13px] text-mute">
        <Link className="hover:text-white" to="/shop">Jerseys</Link> / <Link className="hover:text-white" to={`/shop?team=${product.team_type}`}>{product.team_type === 'club' ? 'Clubs' : 'National teams'}</Link> / <span className="text-white">{product.club_name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-start">
          <div className="relative min-w-0 flex-1 border border-line">
            <Badge badge={product.badge} className="absolute left-4 top-4 z-10" />
            <img src={image(photos[photo])} alt={`${product.product_name} ${product.season}, photo ${photo + 1} of ${photos.length}`} width="960" height="960" className="aspect-square w-full object-cover" />
          </div>
          {photos.length > 1 && (
            <div className="flex gap-3 sm:w-20 sm:flex-col">
              {photos.map((src, i) => (
                <button key={src} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === photo} className={`w-20 border transition-colors ${i === photo ? 'border-lime' : 'border-line hover:border-faint'}`}>
                  <img src={image(src)} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link to={`/shop?club=${encodeURIComponent(product.club_name)}`} className="text-sm text-mute hover:text-lime">{product.club_name}</Link>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-[2.6rem]">{product.product_name}</h1>
          <p className="mt-2 text-mute">Season {product.season}</p>
          <div className="mt-5"><Price product={product} large /></div>

          <div className="mt-7 border-t border-line pt-6">
            <p className="mb-3 font-semibold">Size</p>
            <SizePicker sizes={product.sizes} value={size} onChange={(s) => { setSize(s); setQuantity(1); setNeedSize(false) }} />
            <p aria-live="polite" className={`mt-3 text-sm ${needSize ? 'text-danger' : size && stock <= 5 ? 'text-warn' : 'text-mute'}`}>{needSize ? 'Choose a size first.' : stockText}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} max={size ? stock : 1} disabled={!size} />
            <button className="btn-line min-h-12 flex-1 whitespace-nowrap" disabled={busy || !product.stock} onClick={() => addToCart(false)}><ShoppingBag size={18} aria-hidden /> Add to Cart</button>
            <button className="btn-lime min-h-12 w-full sm:w-auto sm:flex-1" disabled={busy || !product.stock} onClick={() => addToCart(true)}>Buy Now</button>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 max-w-[65ch] whitespace-pre-line text-mute">{product.description}</p>
          </div>
        </div>
      </div>

      {data.related.length > 0 && (
        <section aria-labelledby="related" className="mt-16 border-t border-line pt-10">
          <h2 id="related" className="mb-5 text-2xl font-semibold tracking-tight">You may also like</h2>
          <ProductGrid products={data.related} />
        </section>
      )}
    </div>
  )
}
