import { Ban, Check, CheckCheck, Clock, Package, PackageCheck, RotateCcw, Truck } from 'lucide-react'

const STYLES = {
  pending: ['Pending', Clock, 'text-warn'],
  confirmed: ['Confirmed', Check, 'text-white'],
  processing: ['Processing', Package, 'text-white'],
  packed: ['Packed', PackageCheck, 'text-white'],
  shipped: ['Shipped', Truck, 'text-white'],
  out_for_delivery: ['Out for Delivery', Truck, 'text-white'],
  delivered: ['Delivered', CheckCheck, 'text-lime'],
  cancelled: ['Cancelled', Ban, 'text-danger'],
  paid: ['Paid', Check, 'text-lime'],
  failed: ['Not paid', Ban, 'text-danger'],
  refunded: ['Refunded', RotateCcw, 'text-mute'],
}

export const statusLabel = (status) => STYLES[status][0]

export default function StatusPill({ status }) {
  const [label, Icon, color] = STYLES[status]
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium ${color}`}><Icon size={15} aria-hidden />{label}</span>
}
