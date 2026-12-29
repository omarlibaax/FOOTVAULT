import { Link } from 'react-router-dom'
import { image, money } from '../../services/format.js'

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** The products customers buy most, best first. The bar compares each one with the first. */
export default function TopProducts({ rows, days }) {
  return (
    <section aria-labelledby="top" className="card mt-6 p-5">
      <h2 id="top" className="text-lg font-semibold">Most bought products</h2>
      <p className="text-sm text-mute">By pieces sold in the last {days} days. Cancelled and unpaid orders are not counted.</p>
      {rows.length ? (
        <ol className="mt-3 divide-y divide-line">
          {rows.map((p, i) => (
            <li key={p.id ?? p.label} className="flex items-center gap-3 py-3 sm:gap-4">
              <span className={`w-6 shrink-0 text-center font-semibold tabular-nums ${i === 0 ? 'text-lime' : 'text-mute'}`}>{i + 1}</span>
              {p.image ? <img src={image(p.image)} alt="" className="h-12 w-12 shrink-0 bg-[#fff] object-contain" /> : <span className="h-12 w-12 shrink-0 border border-line" />}
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  {p.id ? <Link to={`/admin/products/${p.id}`} className="truncate font-semibold hover:text-lime">{p.label}</Link> : <span className="truncate font-semibold">{p.label} <span className="font-normal text-faint">(deleted)</span></span>}
                  <strong className="shrink-0 tabular-nums">{p.value} sold</strong>
                </div>
                <div aria-hidden className="mt-1.5 h-2 bg-raised"><div className="h-full rounded-r-sm bg-accent" style={{ width: `${(p.value / rows[0].value) * 100}%` }} /></div>
                <p className="mt-1.5 flex flex-wrap gap-x-4 text-[13px] text-mute">
                  <span>{count(p.orders, 'order')}</span><span>{money(p.sales)} in sales</span>
                  {p.stock !== null && <span className={p.stock ? '' : 'text-danger'}>{p.stock ? `${p.stock} left in stock` : 'Sold out'}</span>}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="mt-3 text-sm text-mute">No sales in the last {days} days.</p>}
    </section>
  )
}
