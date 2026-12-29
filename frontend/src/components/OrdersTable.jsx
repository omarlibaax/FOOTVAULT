import { Link } from 'react-router-dom'
import NextStep from './admin/NextStep.jsx'
import StatusPill from './StatusPill.jsx'
import { date, money } from '../services/format.js'

/** Order rows for the account and admin pages. On phones each row becomes a small card. `onStep` adds the next-step button. */
export default function OrdersTable({ orders, linkTo, showCustomer, onStep }) {
  return (
    <>
      <ul className="divide-y divide-line md:hidden">
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={linkTo(o)} className="block p-4 hover:bg-raised">
              <span className="flex justify-between gap-3 font-semibold"><span>{o.order_number}</span><span className="tabular-nums">{money(o.total_amount)}</span></span>
              <span className="mt-1 flex justify-between gap-3 text-sm text-mute"><span className="truncate">{showCustomer ? o.customer_name : date(o.created_at)}</span><StatusPill status={o.order_status} /></span>
            </Link>
            {onStep && <div className="px-4 pb-4 empty:hidden"><NextStep order={o} onDone={onStep} small /></div>}
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-line">
            <th className="th">Order</th><th className="th">Date</th>{showCustomer && <th className="th">Customer</th>}<th className="th">Status</th><th className="th">Payment</th><th className="th !text-right">Total</th>{onStep && <th className="th">Next step</th>}
          </tr></thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-raised">
                <td className="td"><Link to={linkTo(o)} className="whitespace-nowrap font-semibold hover:text-lime">{o.order_number}</Link></td>
                <td className="td whitespace-nowrap text-mute">{date(o.created_at)}</td>
                {showCustomer && <td className="td max-w-[220px] truncate">{o.customer_name}{!o.user_id && <span className="text-faint"> (guest)</span>}</td>}
                <td className="td"><StatusPill status={o.order_status} /></td>
                <td className="td"><StatusPill status={o.payment_status} /></td>
                <td className="td text-right font-medium tabular-nums">{money(o.total_amount)}</td>
                {onStep && <td className="td"><NextStep order={o} onDone={onStep} small /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
