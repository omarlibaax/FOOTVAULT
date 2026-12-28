import Field from '../Field.jsx'
import { statusLabel } from '../StatusPill.jsx'
import { useForm } from '../../hooks/useForm.js'

/** Move an order to its next delivery step, with an optional note for the customer. */
export default function StatusForm({ steps, onSave }) {
  const { field, busy, submit, setValues } = useForm({ order_status: steps[0], note: '' })
  return (
    <form
      noValidate
      className="card mb-8 grid items-start gap-4 p-5 md:grid-cols-[220px_minmax(0,1fr)_auto]"
      onSubmit={submit(async (v) => {
        await onSave(v.order_status, v.note)
        setValues({ order_status: steps[steps.indexOf(v.order_status) + 1], note: '' })
      })}
    >
      <Field as="select" label="Delivery status" {...field('order_status')}>
        {steps.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
      </Field>
      <Field label="Note for the customer (optional)" maxLength={255} autoComplete="off" {...field('note')} />
      <button className="btn-lime md:mt-[26px]" disabled={busy}>{busy ? 'Saving…' : 'Update status'}</button>
    </form>
  )
}
