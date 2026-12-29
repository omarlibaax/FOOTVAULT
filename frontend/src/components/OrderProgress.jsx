import { Check } from 'lucide-react'
import { statusLabel } from './StatusPill.jsx'
import { ORDER_STEPS, dateTime } from '../services/format.js'

/** The seven delivery steps: a column on phones, a row on wider screens. */
export function OrderProgress({ status, history }) {
  const at = ORDER_STEPS.indexOf(status)
  const when = Object.fromEntries(history.map((h) => [h.order_status, h.created_at]))
  return (
    <ol aria-label="Order progress" className="md:flex">
      {ORDER_STEPS.map((step, i) => {
        const done = i < at || status === 'delivered'
        return (
        <li key={step} aria-current={i === at ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0 md:block md:flex-1 md:pb-0 md:text-center">
          {i > 0 && <span className={`absolute bottom-full left-[13px] h-8 w-0.5 md:bottom-auto md:left-auto md:right-1/2 md:top-3.5 md:h-0.5 md:w-full ${i <= at ? 'bg-accent' : 'bg-line'}`} />}
          <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 md:mx-auto ${done ? 'border-lime bg-lime text-ink' : i === at ? 'border-lime bg-ink' : 'border-line bg-ink'}`}>{done ? <Check size={15} strokeWidth={3} aria-hidden /> : i === at && <span className="h-2.5 w-2.5 rounded-full bg-lime" />}</span>
          <span className="md:mt-2 md:block md:px-1">
            <span className={`block text-sm ${i === at ? 'font-semibold text-white' : 'text-mute'}`}>{statusLabel(step)}</span>
            {i <= at && when[step] && <span className="block text-xs text-faint">{dateTime(when[step])}</span>}
          </span>
        </li>
        )
      })}
    </ol>
  )
}

/** Every status update, newest first. */
export function OrderHistory({ history }) {
  return (
    <section aria-labelledby="history" className="mt-10">
      <h2 id="history" className="text-lg font-semibold">Tracking history</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
        {[...history].reverse().map((h, i) => (
          <li key={history.length - i} className="flex flex-col justify-between gap-x-6 py-3 sm:flex-row">
            <span><strong className="font-medium">{statusLabel(h.order_status)}</strong>{h.note && <span className="block text-mute">{h.note}</span>}</span>
            <time className="shrink-0 text-faint">{dateTime(h.created_at)}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}
