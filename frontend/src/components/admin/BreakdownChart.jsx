import { useId } from 'react'
import { Bar } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext.jsx'
import { chartStyle, noMotion } from './charts.js'

const short = (s) => (s.length > 22 ? `${s.slice(0, 21)}…` : s)

/** Horizontal bars. The value is written beside each name, so nothing depends on hovering. */
export default function BreakdownChart({ title, rows, format = String, empty }) {
  const id = useId()
  const { bar, ticks, tooltip } = chartStyle(useTheme().theme)
  return (
    <section aria-labelledby={id} className="card min-w-0 p-5">
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      {rows.length ? (
        <div className="relative mt-3" style={{ height: rows.length * 48 + 8 }}>
          <Bar
            aria-label={rows.map((r) => `${r.label}: ${format(r.value)}`).join(', ')}
            data={{ labels: rows.map((r) => [short(r.label), format(r.value)]), datasets: [{ data: rows.map((r) => r.value), ...bar, barThickness: 16 }] }}
            options={{
              indexAxis: 'y',
              maintainAspectRatio: false,
              animation: noMotion ? false : { duration: 300 },
              interaction: { mode: 'index', axis: 'y', intersect: false },
              scales: {
                x: { display: false, beginAtZero: true },
                y: { grid: { display: false }, border: { display: false }, ticks: { ...ticks, crossAlign: 'far', autoSkip: false } },
              },
              plugins: { tooltip: { ...tooltip, callbacks: { title: ([i]) => rows[i.dataIndex].label, label: (i) => format(i.raw) } } },
            }}
          />
        </div>
      ) : <p className="mt-2 text-sm text-mute">{empty}</p>}
    </section>
  )
}
