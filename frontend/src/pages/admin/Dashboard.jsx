import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHead from '../../components/admin/PageHead.jsx'
import SalesChart from '../../components/admin/SalesChart.jsx'
import OrdersTable from '../../components/OrdersTable.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { adminApi } from '../../services/api.js'
import { money } from '../../services/format.js'

export default function Dashboard() {
  const [days, setDays] = useState(30)
  const { data, error, loading, reload } = useFetch(() => adminApi.dashboard(days), [days])
  if (error) return <LoadError error={error} retry={reload} />
  if (!data) return <Loading />
  const stats = [
    ['Total sales', money(data.total_sales), null, 'Without cancelled or unpaid online orders'],
    ['Total orders', data.total_orders, '/admin/orders'],
    ['Pending orders', data.pending_orders, '/admin/orders?status=pending'],
    ['Total products', data.total_products, '/admin/products'],
    ['Total customers', data.total_customers, '/admin/customers'],
  ]
  return (
    <>
      <PageHead title="Dashboard" />
      <dl className="card grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        {stats.map(([label, value, to, note], i) => (
          <div key={label} className={`border-line p-5 ${i === 0 ? 'col-span-2 border-b lg:col-span-1 lg:border-b-0' : 'lg:border-l'} ${i % 2 === 0 && i > 0 ? 'border-l' : ''} ${i > 2 ? 'border-t lg:border-t-0' : ''}`}>
            <dt className="text-sm text-mute">{to ? <Link to={to} className="hover:text-lime">{label}</Link> : label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{value}</dd>
            {note && <dd className="mt-1 text-[13px] text-faint">{note}</dd>}
          </div>
        ))}
      </dl>

      <section aria-labelledby="sales" className={`card mt-6 p-5 transition-opacity ${loading ? 'opacity-60' : ''}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="sales" className="text-lg font-semibold">Sales overview</h2>
          <div role="group" aria-label="Period" className="flex border border-line">
            {[7, 30, 90].map((d) => <button key={d} aria-pressed={days === d} onClick={() => setDays(d)} className={`min-h-9 px-3 text-sm ${days === d ? 'bg-raised font-semibold text-lime' : 'text-mute hover:text-white'}`}>{d} days</button>)}
          </div>
        </div>
        <SalesChart data={data.chart} />
      </section>

      <div className="mt-6 grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-labelledby="recent" className="card">
          <div className="flex items-center justify-between p-5 pb-3"><h2 id="recent" className="text-lg font-semibold">Recent orders</h2><Link className="link text-sm" to="/admin/orders">All orders</Link></div>
          {data.recent_orders.length ? <OrdersTable orders={data.recent_orders} linkTo={(o) => `/admin/orders/${o.id}`} showCustomer /> : <p className="p-5 pt-0 text-mute">No orders yet. New orders appear here as soon as they are placed.</p>}
        </section>
        <section aria-labelledby="stock" className="card p-5">
          <h2 id="stock" className="text-lg font-semibold">Low stock</h2>
          {data.low_stock.length ? (
            <ul className="mt-2 divide-y divide-line text-sm">
              {data.low_stock.map((s) => (
                <li key={`${s.id}-${s.size}`} className="flex justify-between gap-3 py-2.5"><Link to={`/admin/products/${s.id}`} className="min-w-0 hover:text-lime">{s.product_name} <span className="text-mute">{s.size}</span></Link><span className={`shrink-0 ${s.stock ? 'text-warn' : 'text-danger'}`}>{s.stock ? `${s.stock} left` : 'Sold out'}</span></li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-mute">Every size has more than 3 in stock.</p>}
        </section>
      </div>
    </>
  )
}
