import { useNavigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import { useForm } from '../hooks/useForm.js'
import { orderApi } from '../services/api.js'

export default function TrackOrder() {
  const navigate = useNavigate()
  const { field, busy, submit } = useForm({ order_number: '', email: '' })
  return (
    <AuthCard title="Track an order" text="Use the order number from your confirmation and the email you ordered with.">
      <form noValidate className="space-y-4" onSubmit={submit(async (v) => navigate(`/order/${(await orderApi.track(v)).order_id}`))}>
        <Field label="Order number" placeholder="FV-000000-XXXXXX" autoComplete="off" {...field('order_number')} />
        <Field label="Email address" type="email" autoComplete="email" {...field('email')} />
        <button className="btn-lime w-full" disabled={busy}>Track order</button>
      </form>
    </AuthCard>
  )
}
