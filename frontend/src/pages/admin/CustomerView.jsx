import { useParams } from 'react-router-dom'
import PageHead from '../../components/admin/PageHead.jsx'
import Field from '../../components/Field.jsx'
import OrdersTable from '../../components/OrdersTable.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useForm } from '../../hooks/useForm.js'
import { adminApi } from '../../services/api.js'
import { date } from '../../services/format.js'

function CustomerForm({ customer, onSaved }) {
  const toast = useToast()
  const { values, set, field, busy, submit } = useForm(customer)
  return (
    <form noValidate className="card space-y-4 p-5" onSubmit={submit(async (v) => {
      toast.success((await adminApi.updateCustomer({ id: v.id, full_name: v.full_name, phone: v.phone, is_active: v.is_active })).message)
      onSaved()
    })}>
      <Field label="Full name" {...field('full_name')} />
      <Field label="Phone number" type="tel" {...field('phone')} />
      <div className="text-sm"><p className="font-medium">Email address</p><p className="break-words text-mute">{customer.email}</p></div>
      <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-4 w-4 accent-lime" checked={values.is_active} onChange={(e) => set('is_active', e.target.checked)} /><span>Can sign in<span className="block text-[13px] text-faint">Untick to block this account.</span></span></label>
      <button className="btn-lime w-full" disabled={busy}>Save customer</button>
    </form>
  )
}

export default function CustomerView() {
  const { id } = useParams()
  const { data, error, reload } = useFetch(() => adminApi.customer(id), [id])
  if (error) return <LoadError error={error} retry={reload} />
  if (!data) return <Loading />
  return (
    <>
      <PageHead title={data.customer.full_name} text={`Joined ${date(data.customer.created_at)}`} back={['Customers', '/admin/customers']} />
      <div className="grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <CustomerForm customer={data.customer} onSaved={reload} />
        <section aria-labelledby="history" className="card">
          <h2 id="history" className="p-5 pb-3 text-lg font-semibold">Order history</h2>
          {data.orders.length ? <OrdersTable orders={data.orders} linkTo={(o) => `/admin/orders/${o.id}`} /> : <p className="p-5 pt-0 text-mute">This customer has not ordered yet.</p>}
        </section>
      </div>
    </>
  )
}
