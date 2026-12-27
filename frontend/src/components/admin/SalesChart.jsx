import { useState } from 'react'
import { money } from '../../services/format.js'

const BAR = '#5DA82A'
const day = (s, options) => new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options })

/** A round number at or above n, so the axis labels stay easy to read. */
function niceMax(n) {
  if (n <= 0) return 100
  const unit = 10 ** Math.floor(Math.log10(n))
  return [1, 2, 4, 5, 10].map((m) => m * unit).find((v) => v >= n)
}

export default function SalesChart({ data }) {
  const [active, setActive] = useState(null)
  const [table, setTable] = useState(false)
  const max = niceMax(Math.max(...data.map((d) => d.sales)))
  const total = data.reduce((sum, d) => sum + d.sales, 0)
  const every = data.length > 60 ? 15 : data.length > 10 ? 5 : 1
  const point = active === null ? null : data[active]

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <p className="text-sm text-mute"><strong className="text-lg text-white">{money(total)}</strong> in the last {data.length} days</p>
        <button className="link text-sm" onClick={() => setTable(!table)}>{table ? 'Show chart' : 'Show table'}</button>
      </div>
      {table ? (
        <div className="max-h-[260px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-panel"><tr><th className="th">Day</th><th className="th !text-right">Orders</th><th className="th !text-right">Sales</th></tr></thead>
            <tbody>
              {[...data].reverse().map((d) => <tr key={d.day} className="border-t border-line"><td className="td !py-2">{day(d.day, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td className="td !py-2 text-right tabular-nums">{d.orders}</td><td className="td !py-2 text-right tabular-nums">{money(d.sales)}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-3">
          <div className="relative w-12 shrink-0 text-right text-xs text-faint" style={{ height: 220 }} aria-hidden>
            {[1, 0.5, 0].map((f) => <span key={f} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - f) * 100}%` }}>${(max * f).toLocaleString('en-US')}</span>)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative" style={{ height: 220 }} onMouseLeave={() => setActive(null)}>
              {[0, 50, 100].map((t) => <span key={t} className="absolute inset-x-0 h-px bg-line" style={{ top: `${t}%` }} />)}
              <div className="absolute inset-0 flex">
                {data.map((d, i) => (
                  <button
                    key={d.day}
                    type="button"
                    tabIndex={d.sales ? 0 : -1}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    aria-label={`${day(d.day, { day: 'numeric', month: 'long' })}: ${money(d.sales)}, ${d.orders} orders`}
                    className="flex h-full min-w-0 flex-1 cursor-default items-end justify-center px-px"
                  >
                    <span className="block w-full max-w-[24px] rounded-t-[4px]" style={{ height: `${(d.sales / max) * 100}%`, minHeight: d.sales ? 2 : 0, background: BAR, filter: active === i ? 'brightness(1.35)' : undefined }} />
                  </button>
                ))}
              </div>
              {point && (
                <div className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap rounded-sm border border-line bg-raised px-3 py-2 text-sm shadow-lg shadow-black/50" style={active < data.length / 2 ? { left: `${((active + 1) / data.length) * 100}%` } : { right: `${((data.length - active) / data.length) * 100}%` }}>
                  <strong className="block">{money(point.sales)}</strong>
                  <span className="text-mute">{point.orders} order{point.orders === 1 ? '' : 's'}, {day(point.day, { day: 'numeric', month: 'short' })}</span>
                </div>
              )}
            </div>
            <div className="mt-2 flex text-xs text-faint" aria-hidden>
              {data.map((d, i) => <span key={d.day} className="relative h-4 min-w-0 flex-1">{(data.length - 1 - i) % every === 0 && <span className={`absolute whitespace-nowrap ${i === data.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>{day(d.day, { day: 'numeric', month: 'short' })}</span>}</span>)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
