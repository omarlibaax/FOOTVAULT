const usd = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const money = (n) => `$ ${usd.format(n)}`

/** The API sends UTC as "2026-12-23 18:04:00". */
const toDate = (s) => new Date(`${s.replace(' ', 'T')}Z`)
export const date = (s) => toDate(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const dateTime = (s) => toDate(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const image = (path) => (path ? import.meta.env.BASE_URL + path : '')

export const jerseyLine = (p) => `${p.kit_type === 'Training' ? 'Training top' : `${p.kit_type} jersey`} ${p.season}`

export const PAYMENT_METHODS = { cod: 'Cash on delivery', online: 'Paid online' }
export const ORDER_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
