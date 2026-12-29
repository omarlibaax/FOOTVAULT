import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, Smartphone } from 'lucide-react'
import DemoBadge from '../components/DemoBadge.jsx'
import Field from '../components/Field.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
import { Loading, Message } from '../components/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useForm } from '../hooks/useForm.js'
import { useTitle } from '../hooks/useTitle.js'
import { orderApi, paymentApi } from '../services/api.js'
import { image, isDemo, money, variantText } from '../services/format.js'

export default function Checkout() {
  useTitle('Checkout')
  const { user } = useAuth()
  const { cart, loading, setCart, clear } = useCart()
  const methods = useFetch(() => paymentApi.methods())
  const [leaving, setLeaving] = useState(false)
  const navigate = useNavigate()
  const { values, setValues, set, field, busy, submit } = useForm({
    full_name: '', email: '', phone: '', district: '', address: '', payment_method: 'cod',
  })

  useEffect(() => {
    if (user) setValues((v) => ({ ...v, full_name: v.full_name || user.full_name, email: v.email || user.email, phone: v.phone || user.phone }))
  }, [user, setValues])

  if (loading || leaving) return <Loading label={leaving ? 'Opening your order' : 'Loading'} />
  if (!cart.items.length) {
    return <Message title="Your cart is empty" text="Add a product before checking out."><Link className="btn-lime" to="/shop">Go to the shop</Link></Message>
  }

  const districts = Object.keys(cart.shipping_districts).sort()
  const shipping = cart.shipping ?? cart.shipping_districts[values.district] ?? null
  const total = Math.round((cart.subtotal + (shipping || 0)) * 100) / 100

  const placeOrder = submit(async (form) => {
    try {
      const result = await orderApi.create({
        ...form,
        expected_total: total,
        ...(user ? {} : { items: cart.items.map(({ product_id, color, size, quantity }) => ({ product_id, color, size, quantity })) }),
      })
      setLeaving(true)
      clear()
      if (result.payment_url) window.location.assign(result.payment_url)
      else if (isDemo(form.payment_method)) navigate(`/pay/${result.order.id}`, { replace: true })
      else navigate(`/order/${result.order.id}`, { replace: true, state: { placed: true } })
    } catch (error) {
      // New prices or stock from the server. The fee is worked out again here, for the chosen district.
      if (error.data?.items) setCart({ ...error.data, shipping: error.data.shipping === 0 ? 0 : null })
      throw error
    }
  })

  const options = [
    ['cod', 'Cash on Delivery', 'Pay in cash when your order arrives.', Banknote],
    ...Object.entries(methods.data?.demo || {}).map(([value, label]) => [value, label, 'Simulated mobile money. No real payment is made.', Smartphone]),
    ...(methods.data?.online ? [['online', 'Pay online', 'You will pay by card on Stripe’s secure page.', CreditCard]] : []),
  ]
  const blocked = cart.items.some((l) => l.problem)

  return (
    <div className="wrap py-8 md:py-12">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Checkout</h1>
      {!user && <p className="mt-2 text-mute">Have an account? <Link className="link" to="/login" state={{ from: '/checkout' }}>Sign in</Link> to keep this order in your history.</p>}
      <form onSubmit={placeOrder} noValidate className="mt-8 gap-12 lg:flex lg:items-start">
        <div className="flex-1 space-y-10">
          <section aria-labelledby="contact">
            <h2 id="contact" className="mb-4 text-xl font-semibold">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Full name" autoComplete="name" {...field('full_name')} />
              <Field label="Email address" type="email" autoComplete="email" {...field('email')} />
              <Field label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
            </div>
          </section>
          <section aria-labelledby="delivery">
            <h2 id="delivery" className="mb-4 text-xl font-semibold">Delivery</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2" as="select" label="District in Mogadishu" hint="We deliver from Hodan. The fee depends on the distance." {...field('district')}>
                <option value="">Choose your district</option>
                {districts.map((d) => <option key={d} value={d}>{d}{cart.shipping === 0 ? '' : `: ${money(cart.shipping_districts[d])}`}</option>)}
              </Field>
              <Field className="sm:col-span-2" label="Delivery address" autoComplete="street-address" hint="Street, house and a landmark nearby" {...field('address')} />
            </div>
          </section>
          <fieldset>
            <legend className="mb-4 text-xl font-semibold">Payment</legend>
            <div className="space-y-3">
              {options.map(([value, label, text, Icon]) => (
                <label key={value} className={`flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors ${values.payment_method === value ? 'border-lime bg-panel' : 'border-line hover:border-faint'}`}>
                  <input type="radio" name="payment_method" value={value} checked={values.payment_method === value} onChange={() => set('payment_method', value)} className="h-4 w-4 accent-lime" />
                  <span className="flex-1"><span className="block font-semibold">{label} {isDemo(value) && <DemoBadge />}</span><span className="text-sm text-mute">{text}</span></span>
                  <Icon size={22} strokeWidth={1.5} className="text-mute" aria-hidden />
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <section aria-labelledby="summary" className="card mt-10 p-5 lg:sticky lg:top-24 lg:mt-0 lg:w-[400px]">
          <h2 id="summary" className="text-lg font-semibold">Order summary</h2>
          <ul className="my-4 divide-y divide-line border-y border-line">
            {cart.items.map((l) => (
              <li key={`${l.product_id}-${l.color}-${l.size}`} className="flex items-center gap-3 py-3">
                <img src={image(l.image)} alt="" className="h-16 w-16 shrink-0 bg-[#fff] object-contain" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">{l.product_name}</p>
                  <p className="text-mute">{variantText(l)}, quantity {l.quantity}</p>
                  {l.problem && <p className="text-danger">{l.problem}</p>}
                </div>
                <p className="shrink-0 text-sm tabular-nums">{money(l.line_total)}</p>
              </li>
            ))}
          </ul>
          <OrderSummary subtotal={cart.subtotal} shipping={shipping} total={total} unknown="Choose a district" />
          <button className="btn-lime mt-5 w-full" disabled={busy || blocked}>{busy ? 'Placing order…' : values.payment_method === 'online' ? 'Continue to payment' : isDemo(values.payment_method) ? 'Continue to demo payment' : 'Place order'}</button>
          <Link to="/cart" className="mt-3 block py-2 text-center text-sm text-mute hover:text-white">Edit cart</Link>
        </section>
      </form>
    </div>
  )
}
