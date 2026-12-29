import { useState } from 'react'
import Field from '../Field.jsx'
import NextStep from './NextStep.jsx'
import { statusLabel } from '../StatusPill.jsx'
import { ORDER_STEPS, ORDER_TASKS, nextStep } from '../../services/format.js'

/** What to do now with this order, and one button that finishes the step. */
export default function StatusForm({ order, onDone }) {
  const [note, setNote] = useState('')
  const at = ORDER_STEPS.indexOf(order.order_status)
  return (
    <section aria-labelledby="next" className="card mb-8 p-5">
      <p className="text-[13px] text-faint">Step {at + 1} of {ORDER_STEPS.length}: {statusLabel(order.order_status)}</p>
      <h2 id="next" className="mt-1 text-lg font-semibold">{order.order_status === 'pending' ? 'This order waits for your approval' : `Next: ${statusLabel(nextStep(order.order_status))}`}</h2>
      <p className="mt-1 text-mute">{ORDER_TASKS[order.order_status][1]}</p>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
        <Field label="Note for the customer (optional)" name="note" maxLength={255} autoComplete="off" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="md:mt-[26px]"><NextStep order={order} note={note} onDone={(data) => { if (data) setNote(''); onDone(data) }} /></div>
      </div>
    </section>
  )
}
