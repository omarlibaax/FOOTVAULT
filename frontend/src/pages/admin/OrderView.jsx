import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHead from '../../components/admin/PageHead.jsx'
import StatusForm from '../../components/admin/StatusForm.jsx'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import OrderDetails from '../../components/OrderDetails.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { orderApi } from '../../services/api.js'
import { ORDER_STEPS } from '../../services/format.js'

export default function OrderView() {
  const { id } = useParams()
  const { data, error, reload, setData } = useFetch(() => orderApi.show(id), [id])
  const [busy, setBusy] = useState(false)
  const [ask, setAsk] = useState(null)
  const toast = useToast()
  if (error) return <LoadError error={error} retry={reload} />
  if (!data) return <Loading />
  const { order } = data
  const update = async (status, note) => {
    const result = await orderApi.updateStatus(order.id, status, note)
    setData(result.data)
    toast.success(result.message)
  }
  const click = async (status) => {
    setBusy(true)
    try { await update(status) } catch (e) { toast.error(e.message); reload() } finally { setBusy(false) }
  }
  const later = order.order_status === 'cancelled' ? [] : ORDER_STEPS.slice(ORDER_STEPS.indexOf(order.order_status) + 1)
  const waiting = order.payment_method !== 'cod' && order.payment_status === 'pending'

  return (
    <>
      <PageHead title={`Order ${order.order_number}`} back={['Orders', '/admin/orders']}>
        {later.length > 0 && <button className="btn-danger" disabled={busy} onClick={() => setAsk({ title: 'Cancel this order?', text: 'The items go back into stock and the order cannot be reopened.', confirm: 'Cancel order', action: () => update('cancelled') })}>Cancel order</button>}
        {order.order_status === 'cancelled' && order.payment_status === 'paid' && <button className="btn-lime" disabled={busy} onClick={() => click('refunded')}>Mark as refunded</button>}
      </PageHead>
      {waiting && later.length > 0 && <p className="mb-4 border border-warn/50 p-4 text-sm">Waiting for the customer to pay. The order can move on once the payment is recorded.</p>}
      {!waiting && later.length > 0 && <StatusForm key={order.id} steps={later} onSave={update} />}
      <OrderDetails order={order} />
      <p className="mt-6 text-sm text-mute">{order.user_id ? <Link className="link" to={`/admin/customers/${order.user_id}`}>View this customer</Link> : 'Placed as a guest, without an account.'}</p>
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </>
  )
}
