import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import Field from '../../components/Field.jsx'
import PageHead from '../../components/admin/PageHead.jsx'
import SearchBox from '../../components/admin/SearchBox.jsx'
import Pagination from '../../components/Pagination.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useForm } from '../../hooks/useForm.js'
import { supportApi } from '../../services/api.js'
import { TOPICS } from '../../services/contact.js'
import { dateTime } from '../../services/format.js'

function MessageCard({ m, onDone }) {
  const toast = useToast()
  const { field, busy, submit } = useForm({ reply: '' })
  const finish = (res) => { toast.success(res.message); window.dispatchEvent(new Event('messages-changed')); onDone() }
  const send = submit(async (v) => finish(await supportApi.update({ id: m.id, reply: v.reply })))
  const mark = submit(async () => finish(await supportApi.update({ id: m.id, status: m.status === 'new' ? 'done' : 'new' })))
  const subject = encodeURIComponent(`KICKZONE: ${TOPICS[m.topic]}`)
  return (
    <li className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 className="font-semibold">{m.user_id ? <Link className="hover:text-lime" to={`/admin/customers/${m.user_id}`}>{m.name}</Link> : <>{m.name} <span className="font-normal text-faint">(guest)</span></>}</h2>
          <p className="text-[13px] text-faint">{TOPICS[m.topic]} · {dateTime(m.created_at)}</p>
        </div>
        <span className={`text-sm font-semibold ${m.status === 'new' ? 'text-lime' : 'text-mute'}`}>{m.status === 'new' ? 'New' : 'Done'}</span>
      </div>
      <p className="mt-3 max-w-3xl whitespace-pre-line break-words">{m.message}</p>
      {m.order_number && <p className="mt-2 text-sm text-mute">Order: {m.order_id ? <Link className="link" to={`/admin/orders/${m.order_id}`}>{m.order_number}</Link> : `${m.order_number} (no order with this number and email)`}</p>}
      {(m.error_text || m.page) && (
        <div className="mt-3 max-w-3xl rounded-sm border border-line bg-raised p-3 text-sm">
          <p className="break-words"><span className="font-semibold text-danger">Error:</span> {m.error_text || 'The page stopped working.'}</p>
          {m.page && <p className="mt-1 break-all text-faint">Page: {m.page}</p>}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <a className="link inline-flex min-w-0 items-center gap-2 break-all" href={`mailto:${m.email}?subject=${subject}`}><Mail size={15} className="shrink-0" aria-hidden /> {m.email}</a>
        {m.phone && <a className="link inline-flex items-center gap-2" href={`tel:${m.phone.replace(/[^\d+]/g, '')}`}><Phone size={15} aria-hidden /> {m.phone}</a>}
      </div>
      {m.reply && <p className="mt-4 max-w-3xl whitespace-pre-line break-words border-l-2 border-lime pl-3"><span className="block text-[13px] text-faint">Your answer, {dateTime(m.replied_at)}</span>{m.reply}</p>}
      {m.status === 'new' && m.user_id && !m.reply && (
        <form noValidate onSubmit={send} className="mt-4 max-w-3xl">
          <Field label="Answer (the customer gets it as a notification)" as="textarea" rows={2} maxLength={500} {...field('reply')} />
          <button className="btn-lime btn-sm mt-3" disabled={busy}>Send answer</button>
        </form>
      )}
      <button className="btn-line btn-sm mt-3" disabled={busy} onClick={mark}>{m.status === 'new' ? 'Mark as done' : 'Move back to new'}</button>
    </li>
  )
}

export default function Messages() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, loading, reload } = useFetch(() => supportApi.list({ scope: 'all', status, search, page }), [status, search, page])
  const onSearch = useCallback((term) => { setSearch(term); setPage(1) }, [])
  return (
    <>
      <PageHead title="Messages" text={data ? `${data.waiting} waiting for an answer` : ' '} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox onSearch={onSearch} placeholder="Name, email, order or text" />
        <select className="input !w-full sm:!w-auto" aria-label="Status" value={status} onChange={(e) => { setParams(e.target.value ? { status: e.target.value } : {}); setPage(1) }}>
          <option value="">New and done</option>
          <option value="new">New</option>
          <option value="done">Done</option>
        </select>
      </div>
      {error ? <LoadError error={error} retry={reload} /> : !data ? <Loading /> : (
        <>
          <ul className={`card divide-y divide-line ${loading ? 'opacity-60' : ''}`}>
            {!data.messages.length && <li className="p-6 text-mute">{search || status ? 'No messages match this search.' : 'No messages yet. Customers write from the Contact us page.'}</li>}
            {data.messages.map((m) => <MessageCard key={m.id} m={m} onDone={reload} />)}
          </ul>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
        </>
      )}
    </>
  )
}
