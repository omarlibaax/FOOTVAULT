import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import HeroSlider from '../components/HeroSlider.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import { LoadError } from '../components/States.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useTitle } from '../hooks/useTitle.js'
import { productApi } from '../services/api.js'

const TABS = [['All', ''], ['Club', 'club'], ['National Team', 'national']]

const FIRST = 8 // jerseys shown before "Show all" is pressed
const FULL = 12 // sections up to this size are shown whole

/** One shelf of the homepage: every product that matches `query`, best sellers first. */
function Shelf({ id, title, query, total, to }) {
  const { data, error, loading, reload } = useFetch(() => productApi.list({ ...query, sort: 'popular', per_page: 60 }), [id])
  const [open, setOpen] = useState(false)
  const products = data?.products
  const short = products && products.length > FULL && !open
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pt-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">{title}</h2>
        <Link to={to} className="link shrink-0 py-1 text-sm" aria-label={`${title}: open in the shop`}>Filter and sort</Link>
      </div>
      {error ? <LoadError error={error} retry={reload} /> : <ProductGrid products={short ? products.slice(0, FIRST) : products} loading={loading} placeholders={Math.min(total || 4, FIRST)} />}
      {short && <div className="mt-6 text-center"><button className="btn-line" onClick={() => setOpen(true)}>Show all {products.length}</button></div>}
    </section>
  )
}

export default function Home() {
  useTitle('')
  const [team, setTeam] = useState('')
  const [sort, setSort] = useState('newest')
  const featured = useFetch(() => productApi.list({ featured: 1, type: 'Jersey', per_page: 10, sort: 'newest' }))
  const latest = useFetch(() => productApi.list({ team, sort, type: 'Jersey', per_page: 8 }), [team, sort])
  const filters = useFetch(() => productApi.filters())
  // Jerseys by team, then every other category that has products. New categories appear by themselves.
  const shelves = [
    { id: 'clubs', short: 'Clubs', title: 'Most popular clubs', query: { team: 'club', type: 'Jersey' }, to: '/shop?team=club&sort=popular' },
    { id: 'national-teams', short: 'National teams', title: 'Most popular national teams', query: { team: 'national', type: 'Jersey' }, to: '/shop?team=national&sort=popular' },
    ...(filters.data?.categories || []).filter((c) => !c.category_name.endsWith('Jerseys')).map((c) => ({
      id: `category-${c.id}`, short: c.category_name, title: c.category_name, total: c.total, query: { category: c.id }, to: `/shop?category=${encodeURIComponent(c.category_name)}`,
    })),
  ]

  return (
    <div className="wrap">
      <HeroSlider products={featured.data?.products || []} />

      <nav aria-label="Products on this page" className="no-bar -mx-4 mt-8 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {shelves.map((x) => <a key={x.id} href={`#${x.id}`} className="shrink-0 border border-line px-4 py-2.5 text-sm text-mute transition-colors hover:border-lime hover:text-white">{x.short}</a>)}
      </nav>
      {shelves.map((x) => <Shelf key={x.id} {...x} />)}

      <section aria-labelledby="latest" className="mt-16 border-t border-line pt-10">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Latest drop</p>
            <h2 id="latest" className="mt-1.5 text-2xl font-semibold tracking-tight">Iconic kits. Fresh looks.</h2>
          </div>
          <div className="no-bar -mx-4 flex items-center gap-5 overflow-x-auto px-4 text-[13px] md:mx-0 md:px-0">
            <Link to="/shop?filters=1" className="flex shrink-0 items-center gap-2.5 py-2 font-semibold hover:text-lime">Filter <SlidersHorizontal size={15} aria-hidden /></Link>
            <span className="h-3 w-px shrink-0 bg-faint" />
            {TABS.map(([label, value]) => (
              <button key={label} aria-pressed={team === value} onClick={() => setTeam(value)} className={`shrink-0 border-b-2 py-2 transition-colors ${team === value ? 'border-lime font-semibold text-lime' : 'border-transparent text-mute hover:text-white'}`}>{label}</button>
            ))}
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className="min-w-0 shrink-0 cursor-pointer bg-ink py-2 text-mute hover:text-white">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>
        {latest.error ? <LoadError error={latest.error} retry={latest.reload} /> : <ProductGrid products={latest.data?.products} loading={latest.loading} placeholders={8} />}
        <div className="mt-8 text-center"><Link to="/shop" className="btn-line">See all products</Link></div>
      </section>

      {filters.data && (
        <section aria-label="Shop by team" className="mt-20 grid gap-10 border-t border-line pt-10 md:grid-cols-2">
          {[['Clubs', filters.data.clubs, 'club'], ['National teams', filters.data.national_teams, 'national']].map(([title, teams, key]) => (
            <div key={key}>
              <h2 className="text-xl font-semibold">{title}</h2>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {teams.map((t) => (
                  <li key={t.name}><Link to={`/shop?team=${key}&club=${encodeURIComponent(t.name)}`} className="block border border-line px-4 py-2.5 text-sm text-mute transition-colors hover:border-lime hover:text-white">{t.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
