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

export default function Home() {
  useTitle('')
  const [team, setTeam] = useState('')
  const [sort, setSort] = useState('newest')
  const featured = useFetch(() => productApi.list({ featured: 1, per_page: 3, sort: 'newest' }))
  const latest = useFetch(() => productApi.list({ team, sort, per_page: 8 }), [team, sort])
  const filters = useFetch(() => productApi.filters())

  return (
    <div className="wrap">
      <HeroSlider products={featured.data?.products || []} />

      <section aria-labelledby="latest" className="pt-8">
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
        <div className="mt-8 text-center"><Link to="/shop" className="btn-line">See all jerseys</Link></div>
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
