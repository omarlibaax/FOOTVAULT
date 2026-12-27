import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import OrderSummary from './OrderSummary.jsx'
import StatusPill, { statusLabel } from './StatusPill.jsx'
import { ORDER_STEPS, dateTime, image, money } from '../services/format.js'

function Progress({ status }) {
  const at = ORDER_STEPS.indexOf(status)
  return (
    <ol aria-label="Order progress" className="flex">
      {ORDER_STEPS.map((step, i) => (
        <li key={step} aria-current={i === at ? 'step' : undefined} className="relative flex-1 text-center">
          {i > 0 && <span className={`absolute right-1/2 top-3.5 h-0.5 w-full ${i <= at ? 'bg-lime' : 'bg-line'}`} />}
          <span className={`relative z-10 mx-auto flex h-7 w-7 items-center justify-center rounded-full border-2 ${i <= at ? 'border-lime bg-lime text-ink' : 'border-line bg-ink'}`}>{i <= at && <Check size={15} strokeWidth={3} aria-hidden />}</span>
          <span className={`mt-2 block text-[11px] sm:text-sm ${i === at ? 'font-semibold text-white' : 'text-mute'}`}>{statusLabel(step)}</span>
        </li>
      ))}
    </ol>
  )
}

export default function OrderDetails({ order }) {
  return (
    <>
      <p className="mt-1 text-mute">Placed {dateTime(order.created_at)}</p>
      <div className="mt-8">
        {order.order_status === 'cancelled'
          ? <p className="border border-line p-4"><StatusPill status="cancelled" /> <span className="ml-2 text-mute">This order was cancelled and will not be delivered.</span></p>
          : <Progress status={order.order_status} />}
      </div>
      <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="divide-y divide-line self-start border-y border-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 py-4">
              {i.image ? <img src={image(i.image)} alt="" className="h-20 w-20 shrink-0 border border-line object-cover" /> : <span className="h-20 w-20 shrink-0 border border-line bg-panel" />}
              <div className="min-w-0 flex-1">
                {i.product_id ? <Link to={`/product/${i.product_id}`} className="font-semibold hover:text-lime">{i.product_name}</Link> : <p className="font-semibold">{i.product_name}</p>}
                <p className="text-sm text-mute">Size {i.size}, quantity {i.quantity}</p>
                <p className="text-sm text-mute">{money(i.unit_price)} each</p>
              </div>
              <p className="shrink-0 tabular-nums">{money(i.line_total)}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-6">
          <div className="card p-5"><OrderSummary subtotal={order.subtotal} shipping={order.shipping_fee} total={order.total_amount} /></div>
          <div className="text-sm">
            <h2 className="font-semibold">Payment</h2>
            <p className="mt-1 text-mute">{order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online payment'}</p>
            <StatusPill status={order.payment_status} />
          </div>
          <div className="text-sm">
            <h2 className="font-semibold">Delivery</h2>
            <address className="mt-1 break-words not-italic text-mute">{order.customer_name}<br />{order.shipping_address}<br />{order.city}, {order.country}<br />{order.customer_phone}<br />{order.customer_email}</address>
          </div>
        </div>
      </div>
    </>
  )
}
