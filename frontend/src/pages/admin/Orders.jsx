import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHead from '../../components/admin/PageHead.jsx'
import SearchBox from '../../components/admin/SearchBox.jsx'
import OrdersTable from '../../components/OrdersTable.jsx'
import Pagination from '../../components/Pagination.jsx'
import { statusLabel } from '../../components/StatusPill.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { orderApi } from '../../services/api.js'
import { ORDER_STEPS } from '../../services/format.js'

export default function Orders() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, loading, reload } = useFetch(() => orderApi.list({ scope: 'all', status, search, page }), [status, search, page])
  const onSearch = useCallback((term) => { setSearch(term); setPage(1) }, [])
  return (
    <>
      <PageHead title="Orders" text={data ? `${data.pagination.total} orders` : ' '} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox onSearch={onSearch} placeholder="Order number, name or email" />
        <select className="input !w-full sm:!w-auto" aria-label="Status" value={status} onChange={(e) => { setParams(e.target.value ? { status: e.target.value } : {}); setPage(1) }}>
          <option value="">Every status</option>
          <option value="to_approve">Waiting for your approval</option>
          {[...ORDER_STEPS, 'cancelled'].map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>
      {error ? <LoadError error={error} retry={reload} /> : !data ? <Loading /> : (
        <>
          <div className={`card ${loading ? 'opacity-60' : ''}`}>
            {data.orders.length ? <OrdersTable orders={data.orders} linkTo={(o) => `/admin/orders/${o.id}`} showCustomer onStep={reload} /> : <p className="p-6 text-mute">{search || status ? status === 'to_approve' && !search ? 'Nothing waits for your approval.' : 'No orders match this search.' : 'No orders yet.'}</p>}
          </div>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
        </>
      )}
    </>
  )
}
