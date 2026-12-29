import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react'
import Field from '../components/Field.jsx'
import { Loading } from '../components/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useForm } from '../hooks/useForm.js'
import { useTitle } from '../hooks/useTitle.js'
import { supportApi } from '../services/api.js'
import { CONTACT, TOPICS, forgetProblem, readProblem } from '../services/contact.js'
import { dateTime } from '../services/format.js'

const WAYS = [
  [Phone, 'Phone', CONTACT.phone, `tel:${CONTACT.phoneLink}`],
  [Mail, 'Email', CONTACT.email, `mailto:${CONTACT.email}`],
  [MapPin, 'Location', CONTACT.place],
]

export default function Contact() {
  useTitle('Contact us')
  const { user, ready } = useAuth()
  // The form fills in the name, email and phone, so it waits until we know who is signed in.
  return ready ? <ContactPage key={user?.id || 'guest'} user={user} /> : <Loading />
}

function ContactPage({ user }) {
  const [params] = useSearchParams()
  const [problem, setProblem] = useState(() => (params.get('problem') ? readProblem() : null))
  const [sent, setSent] = useState(false)
  const mine = useFetch(() => (user ? supportApi.mine() : Promise.resolve({ messages: [] })), [user?.id])
  const { values, field, busy, submit, set } = useForm({
    name: user?.full_name || '', email: user?.email || '', phone: user?.phone || '',
    topic: params.get('problem') ? 'problem' : params.get('order') ? 'order' : '', order_number: params.get('order') || '', message: '',
  })
  const send = submit(async (v) => {
    await supportApi.send({ ...v, ...(problem || {}) })
    forgetProblem()
    setProblem(null)
    set('message', '')
    setSent(true)
    mine.reload()
  })

  return (
    <div className="wrap py-10 md:py-16">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Contact us</h1>
      <p className="mt-2 max-w-xl text-mute">Tell us what you need. Your message goes straight to the shop's admin.</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        {sent ? (
          <div role="status" className="card flex flex-col items-start p-6">
            <CheckCircle2 size={28} className="text-lime" aria-hidden />
            <h2 className="mt-3 text-xl font-semibold">Your message was sent</h2>
            <p className="mt-1 text-mute">{user ? 'We answer in your notifications, by email or by phone.' : `We answer by email at ${values.email} or by phone.`}</p>
            <button className="btn-line mt-5" onClick={() => setSent(false)}>Send another message</button>
          </div>
        ) : (
          <form noValidate onSubmit={send} className="grid content-start gap-4 sm:grid-cols-2">
            {problem && (
              <div className="card p-4 text-sm sm:col-span-2">
                <p className="font-semibold">We add this error to your message</p>
                <p className="mt-1 break-words text-mute">{problem.error_text || 'The page stopped working.'}</p>
                <p className="mt-1 break-all text-faint">Page: {problem.page}</p>
              </div>
            )}
            <Field label="Your name" autoComplete="name" maxLength={120} {...field('name')} />
            <Field label="Email address" type="email" autoComplete="email" {...field('email')} />
            <Field label="Phone number (optional)" type="tel" autoComplete="tel" {...field('phone')} />
            <Field label="What is it about?" as="select" {...field('topic')}>
              <option value="">Choose one</option>
              {Object.entries(TOPICS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </Field>
            {['order', 'problem'].includes(values.topic) && <Field className="sm:col-span-2" label="Order number (optional)" placeholder="KZ-000000-XXXXXX" autoComplete="off" maxLength={30} {...field('order_number')} />}
            <Field className="sm:col-span-2" label="Your message" as="textarea" rows={6} maxLength={1000} hint={values.topic === 'problem' ? 'What were you doing when the problem happened?' : undefined} {...field('message')} />
            <div className="sm:col-span-2"><button className="btn-lime w-full sm:w-auto" disabled={busy}>{busy ? 'Sending' : 'Send message'}</button></div>
          </form>
        )}
        <aside aria-label="Contact details" className="card h-fit divide-y divide-line">
          {WAYS.map(([Icon, label, text, href]) => (
            <div key={label} className="flex items-start gap-4 p-5">
              <Icon size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-lime" aria-hidden />
              <div className="min-w-0">
                <h2 className="text-sm text-mute">{label}</h2>
                {href ? <a href={href} className="mt-0.5 block break-words font-semibold hover:text-lime">{text}</a> : <p className="mt-0.5 font-semibold">{text}</p>}
              </div>
            </div>
          ))}
        </aside>
      </div>
      {mine.data?.messages.length > 0 && (
        <section aria-labelledby="mine" className="mt-14">
          <h2 id="mine" className="text-xl font-semibold">Your messages</h2>
          <ul className="card mt-4 divide-y divide-line">
            {mine.data.messages.map((m) => (
              <li key={m.id} className="p-5">
                <p className="text-[13px] text-faint">{TOPICS[m.topic]} · {dateTime(m.created_at)}</p>
                <p className="mt-1 whitespace-pre-line break-words">{m.message}</p>
                {m.reply
                  ? <p className="mt-3 whitespace-pre-line break-words border-l-2 border-lime pl-3"><span className="block text-[13px] text-faint">Answer from the shop</span>{m.reply}</p>
                  : <p className="mt-2 text-sm text-mute">{m.status === 'done' ? 'Handled by the shop' : 'Waiting for an answer'}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
