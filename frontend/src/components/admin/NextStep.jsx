import { useState } from 'react'
import ConfirmDialog from '../ConfirmDialog.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { orderApi } from '../../services/api.js'
import { ORDER_TASKS, awaitsPayment, money, nextStep } from '../../services/format.js'

/** The one button that moves an order to its next step. Delivery is the last step, so it asks first. */
export default function NextStep({ order, note = '', onDone, small }) {
  const [busy, setBusy] = useState(false)
  const [ask, setAsk] = useState(null)
  const toast = useToast()
  const to = order.order_status === 'cancelled' ? undefined : nextStep(order.order_status)
  if (!to) return null
  if (awaitsPayment(order)) return <span className="text-[13px] text-faint">Waiting for payment</span>

  const move = async () => {
    const result = await orderApi.updateStatus(order.id, to, note)
    toast.success(result.message)
    window.dispatchEvent(new Event('orders-changed'))
    onDone(result.data)
  }
  const click = async () => {
    if (to === 'delivered') {
      const cash = order.payment_method === 'cod'
      return setAsk({
        title: 'Was this order delivered?',
        text: cash ? `Confirm that the customer has the parcel and paid ${money(order.total_amount)} in cash. The payment is recorded as paid.` : 'Confirm that the customer has the parcel. This is the last step.',
        confirm: cash ? 'Delivered and paid' : 'Delivered',
        keep: 'Not yet',
        good: true,
        action: move,
      })
    }
    setBusy(true)
    try { await move() } catch (e) { toast.error(e.message); onDone() } finally { setBusy(false) }
  }
  return (
    <>
      <button type="button" className={`btn-lime whitespace-nowrap ${small ? 'btn-sm' : ''}`} disabled={busy} onClick={click}>{busy ? 'Saving…' : ORDER_TASKS[order.order_status][0]}</button>
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </>
  )
}
