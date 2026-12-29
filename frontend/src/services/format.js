const usd = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const money = (n) => `$ ${usd.format(n)}`

/** The API sends UTC as "2026-12-23 18:04:00". */
const toDate = (s) => new Date(`${s.replace(' ', 'T')}Z`)
export const date = (s) => toDate(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const dateTime = (s) => toDate(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const image = (path) => (path ? import.meta.env.BASE_URL + path : '')

/** The short line under a product's name. */
export const productLine = (p) => {
  if (p.product_type !== 'Jersey') return [p.brand, p.product_type, p.surface].filter(Boolean).join(' · ')
  const line = `${p.kit_type === 'Training' ? 'Training top' : `${p.kit_type} jersey`} ${p.season}`
  // The shop's own designs need no brand; a maker's shirt is told apart by it.
  return p.brand && p.brand !== 'KICKZONE' ? `${line} · ${p.brand}` : line
}
/** Jerseys are known by their team, everything else by its own name. */
export const productTitle = (p) => (p.product_type === 'Jersey' ? p.club_name : p.product_name)
export const variantText = (l) => [l.color, l.size === 'One size' ? 'One size' : `Size ${l.size}`].filter(Boolean).join(', ')

export const PAYMENT_METHODS = { cod: 'Cash on Delivery', online: 'Online payment', evc_demo: 'EVC Plus Demo', waafi_demo: 'Waafi Demo' }
export const isDemo = (method) => method.endsWith('_demo')
export const ORDER_STEPS = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered']
/** What the admin does to finish each step: the button, and what to do before pressing it. */
export const ORDER_TASKS = {
  pending: ['Approve order', 'Check the items, the address and the phone number, then approve.'],
  confirmed: ['Start preparing', 'Press this when you begin collecting the items.'],
  processing: ['Mark as packed', 'Press this when everything is in the parcel.'],
  packed: ['Mark as shipped', 'Press this when the courier has taken the parcel.'],
  shipped: ['Out for delivery', 'Press this when the driver is on the way to the customer.'],
  out_for_delivery: ['Mark as delivered', 'Press this when the customer has received the parcel.'],
}
/** What the customer is waiting for at each step. */
export const ORDER_NOW = {
  pending: 'The shop is checking your order. It moves on once the shop approves it.',
  confirmed: 'Your order is confirmed. The shop will start preparing it.',
  processing: 'The shop is collecting your items.',
  packed: 'Your parcel is packed and waits for the courier.',
  shipped: 'The courier has your parcel.',
  out_for_delivery: 'The driver is on the way to you.',
  delivered: 'You received this order. Thank you.',
}
export const nextStep = (status) => ORDER_STEPS[ORDER_STEPS.indexOf(status) + 1]
export const awaitsPayment = (o) => o.payment_method !== 'cod' && o.payment_status === 'pending' && o.order_status !== 'cancelled'
export const SURFACES = { FG: 'Firm ground (FG)', AG: 'Artificial grass (AG)', SG: 'Soft ground (SG)', TF: 'Turf (TF)', IC: 'Indoor court (IC)' }
/** 14.99 down to 12.00 is a discount of 20 percent. */
export const discount = (price, sale) => (sale > 0 && sale < price ? Math.max(1, Math.round((1 - sale / price) * 100)) : 0)
