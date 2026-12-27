import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHead from '../../components/admin/PageHead.jsx'
import SearchBox from '../../components/admin/SearchBox.jsx'
import Pagination from '../../components/Pagination.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { adminApi } from '../../services/api.js'
import { date, money } from '../../services/format.js'

export default function Customers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, loading, reload } = useFetch(() => adminApi.customers({ search, page }), [search, page])
  const onSearch = useCallback((term) => { setSearch(term); setPage(1) }, [])
  return (
    <>
      <PageHead title="Customers" text={data ? `${data.pagination.total} registered` : ' '} />
      <div className="mb-4"><SearchBox onSearch={onSearch} placeholder="Name, email or phone" /></div>
      {error ? <LoadError error={error} retry={reload} /> : !data ? <Loading /> : (
        <>
          <ul className={`card divide-y divide-line ${loading ? 'opacity-60' : ''}`}>
            {!data.customers.length && <li className="p-6 text-mute">No customers found.</li>}
            {data.customers.map((c) => (
              <li key={c.id}>
                <Link to={`/admin/customers/${c.id}`} className="grid gap-x-4 gap-y-1 p-4 hover:bg-raised md:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr] md:items-center">
                  <span className="min-w-0"><span className="block truncate font-semibold">{c.full_name}{!c.is_active && <span className="ml-2 text-sm font-normal text-danger">Blocked</span>}</span><span className="block truncate text-sm text-mute">{c.email}</span></span>
                  <span className="text-sm text-mute">{c.order_count} order{c.order_count === 1 ? '' : 's'}</span>
                  <span className="text-sm">{money(c.total_spent)} paid</span>
                  <span className="text-sm text-mute">Joined {date(c.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
        </>
      )}
    </>
  )
}
