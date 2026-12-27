import { money } from '../services/format.js'

export default function Price({ product, large }) {
  const onSale = product.sale_price !== null
  return (
    <p className={`flex flex-wrap items-baseline gap-x-3 ${large ? 'text-2xl' : 'text-[15px]'}`}>
      <span className="font-semibold text-lime">{onSale && <span className="sr-only">Now </span>}{money(product.final_price)}</span>
      {onSale && <s className={`text-faint ${large ? 'text-base' : 'text-xs'}`}><span className="sr-only">Was </span>{money(product.price)}</s>}
      {onSale && large && <span className="rounded-sm bg-lime px-2 py-0.5 text-sm font-semibold text-ink">Save {Math.round((1 - product.sale_price / product.price) * 100)}%</span>}
    </p>
  )
}
