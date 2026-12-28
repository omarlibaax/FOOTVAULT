import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Drawer from '../components/Drawer.jsx'
import FilterPanel from '../components/FilterPanel.jsx'
import Pagination from '../components/Pagination.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import { LoadError, Message } from '../components/States.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useTitle } from '../hooks/useTitle.js'
import { productApi } from '../services/api.js'

function heading(params, categoryName) {
  if (params.get('sale') === '1') return 'Sale'
  if (params.get('badge') === 'New') return 'New arrivals'
  if (params.get('category')) return categoryName || 'Products'
  if (params.get('team') === 'club') return 'Club jerseys'
  if (params.get('team') === 'national') return 'National team jerseys'
  if (params.get('type') === 'Jersey') return 'Jerseys'
  return 'All products'
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(params.has('filters') && window.innerWidth < 1024)
  const [term, setTerm] = useState(params.get('search') || '')
  const top = useRef(null)
  const query = Object.fromEntries([...params].filter(([k]) => k !== 'filters'))
  const key = JSON.stringify(query)

  const filters = useFetch(() => productApi.filters({ category: params.get('category') || undefined, type: params.get('type') || undefined }), [params.get('category'), params.get('type')])
  const { data, error, loading, reload } = useFetch(() => productApi.list({ ...query, per_page: 12 }), [key])
  const findCategory = (value) => filters.data?.categories.find((c) => String(c.id) === value || c.category_name === value)
  const title = heading(params, findCategory(params.get('category'))?.category_name)
  useTitle(title)
  useEffect(() => { setTerm(params.get('search') || '') }, [params])

  // The address holds every filter, so results can be shared and the back button works.
  const change = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries({ page: '', filters: '', ...changes }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { preventScrollReset: true })
  }
  const goTo = (page) => {
    change({ page: page > 1 ? String(page) : '' })
    top.current?.scrollIntoView({ block: 'start' })
  }

  const labels = { search: 'Search', type: null, league: null, brand: null, club: null, surface: 'Surface', season: 'Season', size: 'Size', min_price: 'From $', max_price: 'Up to $', category: 'Category' }
  const categoryName = (id) => findCategory(id)?.category_name || id
  const chips = Object.keys(labels).flatMap((k) => {
    const raw = params.get(k)
    if (!raw) return []
    if (k === 'search') return [{ k, text: `“${raw}”`, rest: '' }]
    if (k === 'category') return [{ k, text: categoryName(raw), rest: '' }]
    const values = raw.split(',')
    return values.map((v) => ({ k, text: [labels[k], v].filter(Boolean).join(' '), rest: values.filter((x) => x !== v).join(',') }))
  })
  const clearAll = () => change(Object.fromEntries(Object.keys(labels).map((k) => [k, ''])))
  const panel = filters.data && <FilterPanel options={filters.data} params={params} change={change} />
  const total = data?.pagination.total

  return (
    <div className="wrap py-8 md:py-10" ref={top} style={{ scrollMarginTop: 68 }}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
          <p className="mt-1 text-mute" aria-live="polite">{total === undefined ? '\u00a0' : `${total} product${total === 1 ? '' : 's'}`}</p>
        </div>
        <div className="flex gap-3">
          <form role="search" className="relative min-w-0 flex-1 md:w-64" onSubmit={(e) => { e.preventDefault(); change({ search: term.trim() }) }}>
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
            <input className="input !pl-10" type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search name, team or brand" aria-label="Search by name, team or brand" />
          </form>
          <select className="input !w-auto min-w-0" aria-label="Sort by" value={params.get('sort') || 'newest'} onChange={(e) => change({ sort: e.target.value === 'newest' ? '' : e.target.value })}>
            <option value="newest">Newest</option>
            <option value="popular">Most popular</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>

      <button className="btn-line mt-4 w-full lg:hidden" onClick={() => setOpen(true)}><SlidersHorizontal size={16} aria-hidden /> Filters</button>

      {chips.length > 0 && (
        <ul className="mt-5 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <li key={c.k + c.text}><button onClick={() => change({ [c.k]: c.rest })} aria-label={`Remove filter ${c.text}`} className="flex min-h-9 items-center gap-2 rounded-full border border-line px-3.5 text-[13px] hover:border-white">{c.text} <X size={14} aria-hidden /></button></li>
          ))}
          <li><button onClick={clearAll} className="link px-2 text-[13px]">Clear all</button></li>
        </ul>
      )}

      <div className="mt-6 gap-10 lg:flex">
        <aside aria-label="Filters" className="hidden w-60 shrink-0 lg:block">{panel}</aside>
        <div className="min-w-0 flex-1">
          {error ? <LoadError error={error} retry={reload} />
            : total === 0 ? (
              <Message title="No products match these filters" text="Remove a filter or search for another team or brand.">
                <button className="btn-line" onClick={() => setParams({})}>Show all products</button>
              </Message>
            ) : (
              <>
                <ProductGrid products={data?.products} loading={loading} columns="md:grid-cols-3" placeholders={9} />
                {data && <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={goTo} />}
              </>
            )}
        </div>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filters">
        {panel}
        <button className="btn-lime sticky bottom-4 w-full" onClick={() => setOpen(false)}>Show {total ?? ''} products</button>
      </Drawer>
    </div>
  )
}
