import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import PageHead from '../../components/admin/PageHead.jsx'
import SearchBox from '../../components/admin/SearchBox.jsx'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import Pagination from '../../components/Pagination.jsx'
import Price from '../../components/Price.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { categoryApi, productApi } from '../../services/api.js'
import { image, productLine } from '../../services/format.js'

export default function Products() {
  const [query, setQuery] = useState({ search: '', category: '', scope: 'all', page: 1 })
  const [ask, setAsk] = useState(null)
  const toast = useToast()
  const categories = useFetch(() => categoryApi.list())
  const { data, error, loading, reload } = useFetch(() => productApi.list({ ...query, per_page: 15 }), [query])
  const search = useCallback((term) => setQuery((q) => (q.search === term ? q : { ...q, search: term, page: 1 })), [])

  const remove = (p) => setAsk({
    title: 'Delete this product?',
    text: `${p.product_name} ${p.season} and its images will be removed from the shop. This cannot be undone. Past orders keep its name and price.`,
    confirm: 'Delete product',
    action: async () => { toast.success((await productApi.remove(p.id)).message); reload() },
  })

  return (
    <>
      <PageHead title="Products" text={data ? `${data.pagination.total} products` : ' '}><Link to="/admin/products/new" className="btn-lime"><Plus size={18} aria-hidden /> Add product</Link></PageHead>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox onSearch={search} placeholder="Search products" />
        <select className="input !w-full sm:!w-auto" aria-label="Category" value={query.category} onChange={(e) => setQuery({ ...query, category: e.target.value, page: 1 })}>
          <option value="">All categories</option>
          {categories.data?.categories.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}
        </select>
        <select className="input !w-full sm:!w-auto" aria-label="Status" value={query.scope} onChange={(e) => setQuery({ ...query, scope: e.target.value, page: 1 })}>
          <option value="all">Active and drafts</option>
          <option value="draft">Drafts only</option>
        </select>
      </div>
      {error ? <LoadError error={error} retry={reload} /> : !data ? <Loading /> : (
        <>
          <ul className={`card divide-y divide-line ${loading ? 'opacity-60' : ''}`}>
            {!data.products.length && <li className="p-6 text-mute">No products match this search.</li>}
            {data.products.map((p) => (
              <li key={p.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:px-4">
                {p.main_image ? <img src={image(p.main_image)} alt="" className="h-14 w-14 shrink-0 object-cover" /> : <span className="flex h-14 w-14 shrink-0 items-center justify-center border border-dashed border-faint text-[11px] text-faint">No photo</span>}
                <div className="min-w-0 flex-1 md:grid md:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr] md:items-center md:gap-4">
                  <div className="min-w-0"><Link to={`/admin/products/${p.id}`} className="block truncate font-semibold hover:text-lime">{p.product_name}</Link><p className="truncate text-[13px] text-mute">{productLine(p)}{p.status === 'draft' && <span className="ml-2 text-warn">Draft</span>}</p></div>
                  <Price product={p} />
                  <p className={`text-sm ${p.stock ? 'text-mute' : 'text-danger'}`}>{p.stock ? `${p.stock} in stock` : 'Sold out'}</p>
                  <p className="hidden text-sm text-mute md:block">{p.badge || 'No badge'}</p>
                </div>
                <div className="flex shrink-0">
                  <Link to={`/admin/products/${p.id}`} className="icon-btn" aria-label={`Edit ${p.product_name}`}><Pencil size={17} /></Link>
                  <button onClick={() => remove(p)} className="icon-btn hover:!text-danger" aria-label={`Delete ${p.product_name}`}><Trash2 size={17} /></button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </>
  )
}
