import { useState } from 'react'
import { Bar } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext.jsx'
import { chartStyle, noMotion } from './charts.js'
import { money } from '../../services/format.js'

const day = (s, options) => new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options })

export default function SalesChart({ data }) {
  const { bar, grid, ticks, tooltip } = chartStyle(useTheme().theme)
  const [table, setTable] = useState(false)
  const total = data.reduce((sum, d) => sum + d.sales, 0)
  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <p className="text-sm text-mute"><strong className="text-lg text-white">{money(total)}</strong> in the last {data.length} days</p>
        <button className="link text-sm" onClick={() => setTable(!table)}>{table ? 'Show chart' : 'Show table'}</button>
      </div>
      {table ? (
        <div className="h-[260px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-panel"><tr><th className="th">Day</th><th className="th !text-right">Orders</th><th className="th !text-right">Sales</th></tr></thead>
            <tbody>
              {[...data].reverse().map((d) => <tr key={d.day} className="border-t border-line"><td className="td !py-2">{day(d.day, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td className="td !py-2 text-right tabular-nums">{d.orders}</td><td className="td !py-2 text-right tabular-nums">{money(d.sales)}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative h-[260px]">
          <Bar
            aria-label={`Sales per day, ${money(total)} in the last ${data.length} days`}
            data={{ labels: data.map((d) => day(d.day, { day: 'numeric', month: 'short' })), datasets: [{ data: data.map((d) => d.sales), ...bar, maxBarThickness: 24 }] }}
            options={{
              maintainAspectRatio: false,
              animation: noMotion ? false : { duration: 300 },
              interaction: { mode: 'index', intersect: false },
              scales: {
                x: { grid: { display: false }, border: { color: grid.color }, ticks: { ...ticks, maxRotation: 0, autoSkipPadding: 24 } },
                y: { beginAtZero: true, suggestedMax: total ? undefined : 100, grid, border: { display: false }, ticks: { ...ticks, padding: 8, maxTicksLimit: 5, callback: (v) => `$${v.toLocaleString('en-US')}` } },
              },
              plugins: { tooltip: { ...tooltip, callbacks: { title: ([i]) => money(i.raw), label: (i) => `${data[i.dataIndex].orders} order${data[i.dataIndex].orders === 1 ? '' : 's'}, ${i.label}` } } },
            }}
          />
        </div>
      )}
    </div>
  )
}
