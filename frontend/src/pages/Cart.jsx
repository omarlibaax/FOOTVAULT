import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import OrderSummary from '../components/OrderSummary.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import { Loading, Message } from '../components/States.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useTitle } from '../hooks/useTitle.js'
import { image, jerseyLine, money } from '../services/format.js'

export default function Cart() {
  useTitle('Your cart')
  const { cart, loading, update, remove } = useCart()
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const navigate = useNavigate()
  if (loading) return <Loading />
  if (!cart.items.length) {
    return <Message title="Your cart is empty" text="Pick a jersey and a size and it will show up here."><Link className="btn-lime" to="/shop">Shop jerseys</Link></Message>
  }

  const run = async (action) => {
    setBusy(true)
    try { await action() } catch (e) { toast.error(e.message) } finally { setBusy(false) }
  }
  const blocked = cart.items.some((l) => l.problem)
  const missing = cart.free_shipping_over - cart.subtotal

  return (
    <div className="wrap py-8 md:py-12">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Your cart</h1>
      <div className="mt-6 gap-12 lg:flex lg:items-start">
        <ul className="flex-1 divide-y divide-line border-y border-line">
          {cart.items.map((l) => (
            <li key={`${l.product_id}-${l.size}`} className="flex gap-4 py-5">
              <Link to={`/product/${l.product_id}`} className="w-24 shrink-0 self-start border border-line sm:w-32"><img src={image(l.image)} alt="" className="aspect-square w-full object-cover" /></Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex justify-between gap-4">
                  <div className="min-w-0">
                    <Link to={`/product/${l.product_id}`} className="font-semibold hover:text-lime">{l.product_name}</Link>
                    <p className="text-sm text-mute">{jerseyLine(l)}</p>
                    <p className="mt-1 text-sm">Size {l.size}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold tabular-nums">{money(l.line_total)}</p>
                    {l.quantity > 1 && <p className="text-[13px] text-faint">{money(l.unit_price)} each</p>}
                  </div>
                </div>
                {l.problem && <p className="text-sm text-danger" role="alert">{l.problem} {l.stock > 0 ? 'Lower the quantity to continue.' : 'Remove it to continue.'}</p>}
                <div className="flex flex-wrap items-center justify-between gap-x-3">
                  <QuantityStepper small value={l.quantity} max={l.stock} disabled={busy} label={`Quantity of ${l.product_name}, size ${l.size}`} onChange={(quantity) => run(() => update({ product_id: l.product_id, size: l.size, quantity }))} />
                  <button className="flex min-h-10 items-center gap-2 text-sm text-mute hover:text-danger" disabled={busy} onClick={() => run(() => remove(l))} aria-label={`Remove ${l.product_name}, size ${l.size}`}><Trash2 size={16} aria-hidden /> Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <section aria-label="Order total" className="card mt-8 p-5 lg:sticky lg:top-24 lg:mt-0 lg:w-[360px]">
          <OrderSummary subtotal={cart.subtotal} shipping={cart.shipping} total={cart.total} />
          {missing > 0 && <p className="mt-4 text-[13px] text-mute">Spend {money(missing)} more for free shipping.</p>}
          <button className="btn-lime mt-5 w-full" disabled={blocked || busy} onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          <Link to="/shop" className="btn-line mt-3 w-full">Continue Shopping</Link>
        </section>
      </div>
    </div>
  )
}
