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
export const SURFACES = ['FG', 'AG', 'SG', 'TF', 'IC']
export const PRODUCT_TYPES = ['Jersey', 'Boots', 'Socks', 'Referee equipment', 'Football', 'Goalkeeper gloves', 'Shin guards', 'Bag', 'Bottle', 'Training equipment', 'Sportswear', 'Fitness']
export const SIZE_SETS = {
  Clothing: ['S', 'M', 'L', 'XL', 'XXL'],
  Boot: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
  Single: ['One size'],
}
