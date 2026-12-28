import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Smartphone } from 'lucide-react'
import DemoBadge from '../components/DemoBadge.jsx'
import Field from '../components/Field.jsx'
import { LoadError, Loading, Message } from '../components/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useForm } from '../hooks/useForm.js'
import { useTitle } from '../hooks/useTitle.js'
import { orderApi, paymentApi } from '../services/api.js'
import { PAYMENT_METHODS, isDemo, money } from '../services/format.js'

/** Simulated mobile money. The tester plays the part of the phone and picks what happens. */
export default function DemoPayment() {
  useTitle('Demo payment')
  const { id } = useParams()
  const { user, ready } = useAuth()
  const navigate = useNavigate()
  const { data, error, reload } = useFetch(() => (ready ? orderApi.show(id) : Promise.resolve(null)), [id, ready, user?.id])
  const { values, setValues, field, busy, submit } = useForm({ phone: '' })
  const [asked, setAsked] = useState(false)
  const [failed, setFailed] = useState('')
  const order = data?.order

  useEffect(() => {
    if (order) setValues((v) => ({ phone: v.phone || order.customer_phone }))
  }, [order, setValues])

  if (error?.status === 404) return <Message title="We could not find that order" text="Sign in with the account you ordered with."><Link className="btn-lime" to="/login" state={{ from: `/pay/${id}` }}>Sign in</Link></Message>
  if (error) return <LoadError error={error} retry={reload} />
  if (!order) return <Loading />
  if (!isDemo(order.payment_method) || order.payment_status !== 'pending' || order.order_status === 'cancelled') return <Navigate to={`/order/${id}`} replace />

  const method = PAYMENT_METHODS[order.payment_method]
  const answer = (outcome) => submit(async ({ phone }) => {
    try {
      const result = await paymentApi.demo({ order_id: order.id, phone, outcome })
      if (outcome === 'approve') navigate(`/order/${id}`, { replace: true, state: { placed: true } })
      else { setFailed(result.data.order.payments[0].failure_reason); setAsked(false) }
    } catch (e) {
      setAsked(false)
      throw e
    }
  })

  return (
    <div className="wrap max-w-[560px] py-8 md:py-12">
      <p role="note" className="border border-warn/60 p-4 text-sm"><DemoBadge /> <strong className="ml-1">This is a simulation.</strong> <span className="text-mute">No payment company is contacted and no money moves. Never type a real PIN here.</span></p>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">{method}</h1>
      <p className="mt-1 text-mute">Order {order.order_number}</p>
      <p className="mt-6 text-4xl font-semibold tabular-nums text-lime">{money(order.total_amount)}</p>

      {failed && !asked && <p role="alert" className="mt-6 border border-danger/60 p-4 text-sm"><strong className="block text-danger">Payment failed</strong>{failed} You can try again.</p>}

      {!asked ? (
        <form noValidate className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); setFailed(''); setAsked(true) }}>
          <Field label="Mobile money number" type="tel" autoComplete="tel" hint="Any number works in the demo. It is not contacted." {...field('phone')} />
          <button className="btn-lime w-full" disabled={!values.phone.trim()}>Send demo payment request</button>
        </form>
      ) : (
        <section aria-labelledby="phone" className="card mt-6 p-5">
          <h2 id="phone" className="flex items-center gap-2 font-semibold"><Smartphone size={20} strokeWidth={1.75} aria-hidden /> Simulated phone</h2>
          <p className="mt-3 text-mute">Pay {money(order.total_amount)} to KICKZONE from {values.phone}?</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button className="btn-lime sm:col-span-2" disabled={busy} onClick={answer('approve')}>{busy ? 'Working…' : 'Approve payment'}</button>
            <button className="btn-line" disabled={busy} onClick={answer('decline')}>Decline</button>
            <button className="btn-line" disabled={busy} onClick={answer('low_balance')}>Not enough balance</button>
          </div>
        </section>
      )}
      <Link to={`/order/${id}`} className="mt-4 block py-2 text-center text-sm text-mute hover:text-white">Pay later</Link>
    </div>
  )
}
