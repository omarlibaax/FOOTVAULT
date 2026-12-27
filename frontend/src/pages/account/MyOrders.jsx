import { useState } from 'react'
import { Link } from 'react-router-dom'
import OrdersTable from '../../components/OrdersTable.jsx'
import Pagination from '../../components/Pagination.jsx'
import { LoadError, Loading, Message } from '../../components/States.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useTitle } from '../../hooks/useTitle.js'
import { orderApi } from '../../services/api.js'

export default function MyOrders() {
  useTitle('Your orders')
  const [page, setPage] = useState(1)
  const { data, error, reload } = useFetch(() => orderApi.list({ page, per_page: 10 }), [page])
  if (error) return <LoadError error={error} retry={reload} />
  if (!data) return <Loading />
  if (!data.orders.length) return <Message title="No orders yet" text="Your orders and their delivery status will show up here."><Link className="btn-lime" to="/shop">Shop jerseys</Link></Message>
  return (
    <>
      <div className="card"><OrdersTable orders={data.orders} linkTo={(o) => `/order/${o.id}`} /></div>
      <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
    </>
  )
}
