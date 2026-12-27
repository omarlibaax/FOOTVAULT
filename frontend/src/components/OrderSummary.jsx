import { money } from '../services/format.js'

/** Subtotal, shipping and total for a cart or an order. */
export default function OrderSummary({ subtotal, shipping, total }) {
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-mute">Shipping</dt><dd className="tabular-nums">{shipping ? money(shipping) : 'Free'}</dd></div>
      <div className="flex items-baseline justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums text-lime">{money(total)}</dd></div>
    </dl>
  )
}
