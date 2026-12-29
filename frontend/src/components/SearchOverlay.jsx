import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { productApi } from '../services/api.js'
import { image, money, productLine, productTitle } from '../services/format.js'

export default function SearchOverlay({ onClose }) {
  const [term, setTerm] = useState('')
  const [found, setFound] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (term.trim().length < 2) { setFound(null); return }
    let current = true
    const timer = setTimeout(() => {
      productApi.list({ search: term, per_page: 5 }).then((d) => current && setFound(d)).catch(() => current && setFound(null))
    }, 250)
    return () => { current = false; clearTimeout(timer) }
  }, [term])

  const submit = (e) => {
    e.preventDefault()
    if (term.trim()) navigate(`/shop?search=${encodeURIComponent(term.trim())}`)
  }

  return (
    <>
      <div className="fixed inset-0 top-[68px] z-30 bg-black/70" onClick={onClose} />
      <div className="absolute inset-x-0 top-full z-40 border-b border-line bg-ink">
        <div className="wrap py-6">
          <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-faint focus-within:border-lime">
            <Search size={20} className="text-faint" aria-hidden />
            <input autoFocus value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search a team, brand or product" aria-label="Search products" className="h-12 min-w-0 flex-1 bg-transparent text-lg placeholder:text-faint focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" />
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search"><X size={20} /></button>
          </form>
          {found && (
            <div className="mt-4">
              {found.products.length === 0 && <p className="py-3 text-mute">No products match “{term.trim()}”. Try a team or brand name.</p>}
              <ul>
                {found.products.map((p) => (
                  <li key={p.id}>
                    <Link to={`/product/${p.id}`} className="flex items-center gap-4 rounded-sm p-2 hover:bg-raised">
                      <img src={image(p.main_image)} alt="" className="h-12 w-12 rounded-sm bg-[#fff] object-contain" />
                      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{productTitle(p)}</span><span className="text-[13px] text-mute">{productLine(p)}</span></span>
                      <span className="text-lime">{money(p.final_price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {found.pagination.total > 5 && <button onClick={submit} className="link mt-3 px-2">See all {found.pagination.total} products</button>}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
