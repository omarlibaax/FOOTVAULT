import { Link } from 'react-router-dom'
import DemoBadge from './DemoBadge.jsx'
import { OrderHistory, OrderProgress } from './OrderProgress.jsx'
import OrderSummary from './OrderSummary.jsx'
import StatusPill from './StatusPill.jsx'
import { ORDER_NOW, PAYMENT_METHODS, awaitsPayment, dateTime, image, isDemo, money, variantText } from '../services/format.js'

export default function OrderDetails({ order, admin }) {
  return (
    <>
      <p className="mt-1 text-mute">Placed {dateTime(order.created_at)}</p>
      <div className="mt-8">
        {order.order_status === 'cancelled'
          ? <p className="border border-line p-4"><StatusPill status="cancelled" /> <span className="ml-2 text-mute">This order was cancelled and will not be delivered.</span></p>
          : <OrderProgress status={order.order_status} history={order.history} />}
        {!admin && order.order_status !== 'cancelled' && !awaitsPayment(order) && <p role="status" className="mt-6 border border-line p-4 text-sm text-mute"><strong className="text-white">Now:</strong> {ORDER_NOW[order.order_status]}</p>}
      </div>
      <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="divide-y divide-line self-start border-y border-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 py-4">
              {i.image ? <img src={image(i.image)} alt="" className="h-20 w-20 shrink-0 border border-line bg-[#fff] object-contain" /> : <span className="h-20 w-20 shrink-0 border border-line bg-panel" />}
              <div className="min-w-0 flex-1">
                {i.product_id ? <Link to={`/product/${i.product_id}`} className="font-semibold hover:text-lime">{i.product_name}</Link> : <p className="font-semibold">{i.product_name}</p>}
                <p className="text-sm text-mute">{variantText(i)}, quantity {i.quantity}</p>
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
            <p className="mt-1 text-mute">{PAYMENT_METHODS[order.payment_method]} {isDemo(order.payment_method) && <DemoBadge />}</p>
            <StatusPill status={order.payment_status} />
            {isDemo(order.payment_method) && (
              <ul className="mt-3 space-y-2 border-t border-line pt-3 text-[13px] text-mute">
                {order.payments.map((p) => <li key={p.transaction_reference} className="break-words">{p.transaction_reference}<span className="block text-faint">{p.payment_status === 'pending' ? 'Waiting for the demo payment.' : p.payment_status === 'failed' ? p.failure_reason || 'Not paid.' : p.payment_status === 'paid' ? 'Paid (simulated).' : 'Refunded (simulated).'}</span></li>)}
              </ul>
            )}
          </div>
          <div className="text-sm">
            <h2 className="font-semibold">Delivery</h2>
            <address className="mt-1 break-words not-italic text-mute">{order.customer_name}<br />{order.shipping_address}<br />{order.city}, {order.country}<br />{order.customer_phone}<br />{order.customer_email}</address>
          </div>
        </div>
      </div>
      <OrderHistory history={order.history} />
    </>
  )
}
