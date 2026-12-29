import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import OrderDetails from '../components/OrderDetails.jsx'
import { LoadError, Loading, Message } from '../components/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useTitle } from '../hooks/useTitle.js'
import { orderApi, paymentApi } from '../services/api.js'
import { awaitsPayment, isDemo } from '../services/format.js'

/** Order confirmation, details and tracking, for customers and guests. */
export default function Order() {
  const { id } = useParams()
  const { state } = useLocation()
  const [query] = useSearchParams()
  const { user, ready } = useAuth()
  const toast = useToast()
  const { data, error, reload, setData } = useFetch(() => (ready ? orderApi.show(id) : Promise.resolve(null)), [id, ready, user?.id])
  const [busy, setBusy] = useState(false)
  const checked = useRef(false)
  const order = data?.order
  useTitle(order ? `Order ${order.order_number}` : 'Order')
  const unpaid = order && awaitsPayment(order)
  const moving = order && !['delivered', 'cancelled'].includes(order.order_status)
  const unpaidOnline = order?.payment_method === 'online' && order.payment_status === 'pending' && order.order_status !== 'cancelled'

  // Pick up new delivery steps while the page is open and in view.
  useEffect(() => {
    if (!moving) return undefined
    const timer = setInterval(() => { if (!document.hidden) orderApi.show(id).then(setData).catch(() => {}) }, 15000)
    return () => clearInterval(timer)
  }, [moving, id, setData])

  // Back from Stripe: the server asks Stripe whether the payment went through.
  useEffect(() => {
    if (!unpaidOnline || checked.current) return
    checked.current = true
    paymentApi.verify(id).then(setData).catch((e) => toast.error(e.message))
  }, [unpaidOnline, id, setData, toast])

  if (error?.status === 404) {
    return <Message title="We could not find that order" text="Sign in with the account you ordered with, or look it up with your order number."><Link className="btn-lime" to="/login" state={{ from: `/order/${id}` }}>Sign in</Link><Link className="btn-line" to="/track">Track an order</Link></Message>
  }
  if (error) return <LoadError error={error} retry={reload} />
  if (!order) return <Loading />

  const pay = async () => {
    setBusy(true)
    try {
      window.location.assign((await paymentApi.start(order.id)).payment_url)
    } catch (e) {
      toast.error(e.message)
      reload()
      setBusy(false)
    }
  }
  const placed = state?.placed || (query.get('payment') === 'return' && order.payment_status === 'paid')

  return (
    <div className="wrap max-w-[1000px] py-8 md:py-12">
      {placed && (
        <div className="mb-10 flex items-start gap-4 border-b border-line pb-10">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lime text-ink"><Check size={26} strokeWidth={2.5} aria-hidden /></span>
          <div>
            <p className="text-3xl font-semibold tracking-tight">Order placed</p>
            <p className="mt-1 text-mute">Your order number is <strong className="text-white">{order.order_number}</strong>. Keep it with your email address to track the order.</p>
          </div>
        </div>
      )}
      {unpaid && (
        <div role="status" className="mb-8 flex flex-col items-start justify-between gap-4 border border-warn/50 p-5 sm:flex-row sm:items-center">
          <p><strong className="block">Payment not completed</strong><span className="text-mute">Your items are reserved. Finish the payment to confirm the order.</span></p>
          {isDemo(order.payment_method)
            ? <Link className="btn-lime shrink-0" to={`/pay/${order.id}`}>Pay now (demo)</Link>
            : <button className="btn-lime shrink-0" onClick={pay} disabled={busy}>Pay now</button>}
        </div>
      )}
      <h1 className="text-2xl font-semibold tracking-tight">Order {order.order_number}</h1>
      <OrderDetails order={order} />
      <div className="mt-8 flex flex-wrap gap-3">
        {user?.role === 'admin' && <Link to={`/admin/orders/${order.id}`} className="btn-lime">Manage this order</Link>}
        {user && <Link to="/account" className="btn-line">Your orders</Link>}
        <Link to="/shop" className="btn-line">Continue Shopping</Link>
      </div>
    </div>
  )
}
