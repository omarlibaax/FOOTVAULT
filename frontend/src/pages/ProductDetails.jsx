import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import Badges from '../components/Badge.jsx'
import Price from '../components/Price.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import Reviews from '../components/Reviews.jsx'
import SizePicker from '../components/SizePicker.jsx'
import Stars from '../components/Stars.jsx'
import WishlistButton from '../components/WishlistButton.jsx'
import { LoadError, Loading, Message } from '../components/States.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useTitle } from '../hooks/useTitle.js'
import { productApi } from '../services/api.js'
import { image, SURFACES, variantText } from '../services/format.js'

export default function ProductDetails() {
  const { id } = useParams()
  const { data, error, reload } = useFetch(() => productApi.show(id), [id])
  const [photo, setPhoto] = useState(0)
  const [size, setSize] = useState(null)
  const [pickedColor, setPickedColor] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [needSize, setNeedSize] = useState(false)
  const [busy, setBusy] = useState(false)
  const { add } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const product = data?.product
  useTitle(product?.product_name)

  const onlySize = product?.sizes.length && product.sizes.every((s) => s.size === product.sizes[0].size) ? product.sizes[0].size : null
  useEffect(() => { setPhoto(0); setSize(null); setPickedColor(null); setQuantity(1); setNeedSize(false) }, [id])
  useEffect(() => { if (onlySize) setSize(onlySize) }, [id, onlySize])

  if (error?.status === 404 || error?.status === 422) {
    return <Message title="We could not find that product" text="It may have been removed from the shop."><Link className="btn-lime" to="/shop">See all products</Link></Message>
  }
  if (error) return <LoadError error={error} retry={reload} />
  if (!product || String(product.id) !== id) return <Loading />

  const photos = [product.main_image, ...product.images].filter(Boolean)
  const credit = product.credits.find((c) => c.image_path === photos[photo])
  // A product with one color has it chosen already; with several the customer must pick.
  const color = product.colors.length > 1 ? pickedColor : product.colors[0] || ''
  const allSizes = product.sizes.filter((s, i, all) => all.findIndex((x) => x.size === s.size) === i)
  const sizes = color === null ? allSizes.map((s) => ({ ...s, stock: product.sizes.filter((x) => x.size === s.size).reduce((n, x) => n + x.stock, 0) })) : product.sizes.filter((s) => s.color === color)
  const stock = color === null ? 0 : sizes.find((s) => s.size === size)?.stock ?? 0
  const chosen = Boolean(size) && color !== null
  const isJersey = product.product_type === 'Jersey'
  const facts = [['Brand', product.brand], ['Type', product.product_type], ['Model', product.model], ['Made for', product.surface && SURFACES[product.surface]], ['League', isJersey && product.league], ['Product code', product.sku]].filter(([, value]) => value)

  const addToCart = async (buyNow) => {
    if (!chosen) { setNeedSize(true); return }
    setBusy(true)
    try {
      await add({ product_id: product.id, color, size, quantity })
      if (buyNow) navigate('/checkout')
      else toast.success(`${product.product_name}, ${variantText({ color, size })}, is in your cart.`, <Link className="link" to="/cart">View cart</Link>)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  const missing = color === null ? 'a color' : 'a size'
  let stockText = `Choose ${missing} to see what is in stock.`
  if (!product.stock) stockText = 'Sold out in every size.'
  else if (chosen) stockText = stock <= 5 ? `Only ${stock} left.` : `${stock} in stock.`

  return (
    <div className="wrap py-6 md:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 text-[13px] text-mute">
        <Link className="hover:text-white" to="/shop">Shop</Link> / <Link className="hover:text-white" to={`/shop?category=${encodeURIComponent(product.category_name)}`}>{product.category_name}</Link> / <span className="text-white">{isJersey ? product.club_name : product.product_name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-start">
          <div className="relative min-w-0 flex-1 border border-line">
            <Badges product={product} className="absolute left-4 top-4 z-10" />
            <img src={image(photos[photo])} alt={`${`${product.product_name} ${product.season}`.trim()}, photo ${photo + 1} of ${photos.length}`} width="960" height="960" className="aspect-square w-full bg-[#fff] object-contain" />
            {credit && <p className="border-t border-line px-3 py-2 text-xs text-faint">Photo: <a className="underline hover:text-white" href={credit.source_url} target="_blank" rel="noreferrer">{credit.author || credit.title}</a>, {credit.license_url ? <a className="underline hover:text-white" href={credit.license_url} target="_blank" rel="noreferrer">{credit.license}</a> : credit.license}. Cropped and resized.</p>}
          </div>
          {photos.length > 1 && (
            <div className="flex gap-3 sm:w-20 sm:flex-col">
              {photos.map((src, i) => (
                <button key={src} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === photo} className={`w-20 border transition-colors ${i === photo ? 'border-lime' : 'border-line hover:border-faint'}`}>
                  <img src={image(src)} alt="" className="aspect-square w-full bg-[#fff] object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            {(isJersey ? product.club_name : product.brand) ? <Link to={isJersey ? `/shop?club=${encodeURIComponent(product.club_name)}` : `/shop?brand=${encodeURIComponent(product.brand)}`} className="text-sm text-mute hover:text-lime">{isJersey ? product.club_name : product.brand}</Link> : <span className="text-sm text-mute">{product.category_name}</span>}
            <WishlistButton product={product} />
          </div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-[2.6rem]">{product.product_name}</h1>
          {product.season && <p className="mt-2 text-mute">Season {product.season}</p>}
          {product.review_count > 0 && <Stars value={product.rating} count={product.review_count} className="mt-2" />}
          <div className="mt-5"><Price product={product} large /></div>

          <div className="mt-7 border-t border-line pt-6">
            {product.colors.length > 0 && (
              <div className="mb-6">
                <p className="mb-3 font-semibold">Color{color && <span className="font-normal text-mute">: {color}</span>}</p>
                {product.colors.length > 1 && (
                  <div role="group" aria-label="Color" className="flex flex-wrap gap-2.5">
                    {product.colors.map((c) => <button key={c} type="button" aria-pressed={c === color} onClick={() => { setPickedColor(c); setQuantity(1); setNeedSize(false) }} className={`h-12 border px-4 text-sm font-medium transition-colors ${c === color ? 'border-lime bg-lime text-ink' : 'border-line hover:border-white'}`}>{c}</button>)}
                  </div>
                )}
              </div>
            )}
            <p className="mb-3 font-semibold">Size</p>
            <SizePicker sizes={sizes} value={size} onChange={(s) => { setSize(s); setQuantity(1); setNeedSize(false) }} />
            <p aria-live="polite" className={`mt-3 text-sm ${needSize ? 'text-danger' : chosen && stock <= 5 ? 'text-warn' : 'text-mute'}`}>{needSize ? `Choose ${missing} first.` : stockText}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} max={chosen ? stock : 1} disabled={!chosen} />
            <button className="btn-line min-h-12 flex-1 whitespace-nowrap" disabled={busy || !product.stock} onClick={() => addToCart(false)}><ShoppingBag size={18} aria-hidden /> Add to Cart</button>
            <button className="btn-lime min-h-12 w-full sm:w-auto sm:flex-1" disabled={busy || !product.stock} onClick={() => addToCart(true)}>Buy Now</button>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 max-w-[65ch] whitespace-pre-line text-mute">{product.description}</p>
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {facts.map(([label, value]) => <div key={label} className="contents"><dt className="text-faint">{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>
        </div>
      </div>

      <Reviews product={product} reviews={data.reviews} canReview={data.can_review} onChange={reload} />

      {data.related.length > 0 && (
        <section aria-labelledby="related" className="mt-16 border-t border-line pt-10">
          <h2 id="related" className="mb-5 text-2xl font-semibold tracking-tight">You may also like</h2>
          <ProductGrid products={data.related} />
        </section>
      )}
    </div>
  )
}
