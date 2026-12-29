import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import Logo from './Logo.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import Drawer from './Drawer.jsx'
import SearchOverlay from './SearchOverlay.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useNotifications } from '../context/NotificationContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const LINKS = [
  { label: 'Shop all', to: '/shop', match: () => true },
  { label: 'Jerseys', to: '/shop?type=Jersey', match: (q) => q.get('type') === 'Jersey' },
  { label: 'Clubs', to: '/shop?team=club', match: (q) => q.get('team') === 'club' },
  { label: 'National Teams', to: '/shop?team=national', match: (q) => q.get('team') === 'national' },
  { label: 'Boots', to: '/shop?category=Football+Boots', match: (q) => q.get('category') === 'Football Boots' },
  { label: 'Referee', to: '/shop?category=Referee+Equipment', match: (q) => q.get('category') === 'Referee Equipment' },
  { label: 'Training', to: '/shop?category=Training+Equipment', match: (q) => q.get('category') === 'Training Equipment' },
  { label: 'New Arrivals', to: '/shop?badge=New', match: (q) => q.get('badge') === 'New' },
  { label: 'Sale', to: '/shop?sale=1', match: (q) => q.get('sale') === '1' },
]

export default function Navbar() {
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const { cart } = useCart()
  const { user } = useAuth()
  const { unread } = useNotifications()
  const { pathname, search: query } = useLocation()
  const params = new URLSearchParams(query)
  const active = pathname === '/shop' ? LINKS.filter((l) => l !== LINKS[0]).find((l) => l.match(params)) || LINKS[0] : pathname === '/' ? LINKS[0] : null

  useEffect(() => { setMenu(false); setSearch(false) }, [pathname, query])

  return (
    <header className="sticky top-0 z-40 bg-ink">
      <div className="wrap">
        <div className="flex h-[68px] items-center justify-between gap-4 border-b border-line">
          <div className="flex items-center gap-1 xl:flex-1">
            <button className="icon-btn -ml-2.5 xl:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} /></button>
            <Logo />
          </div>
          <nav aria-label="Main" className="hidden h-full xl:block">
            <ul className="flex h-full items-center gap-5 min-[1400px]:gap-7">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    aria-current={l === active ? 'page' : undefined}
                    className={`relative block whitespace-nowrap py-2 text-[13px] xl:text-sm transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300 hover:text-white ${l === active ? 'font-semibold text-white after:scale-x-100' : 'text-mute after:scale-x-0'}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center justify-end gap-0.5 sm:gap-2 xl:flex-1">
            <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Search products"><Search size={20} strokeWidth={1.75} /></button>
            <ThemeToggle className="max-sm:hidden" />
            <Link className="icon-btn" to={user ? '/account' : '/login'} aria-label={user ? 'Your account' : 'Sign in'}><User size={20} strokeWidth={1.75} /></Link>
            {user && (
              <Link className="icon-btn relative" to="/account/notifications" aria-label={`Notifications, ${unread} unread`}>
                <Bell size={20} strokeWidth={1.75} />
                {unread > 0 && <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime px-1 text-[11px] font-bold leading-none text-ink">{unread > 99 ? '99+' : unread}</span>}
              </Link>
            )}
            <Link className="icon-btn max-sm:hidden" to="/account/wishlist" aria-label="Your wishlist"><Heart size={20} strokeWidth={1.75} /></Link>
            <Link className="icon-btn relative -mr-2" to="/cart" aria-label={`Cart, ${cart.count} item${cart.count === 1 ? '' : 's'}`}>
              <ShoppingBag size={20} strokeWidth={1.75} />
              {cart.count > 0 && (
                <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime px-1 text-[11px] font-bold leading-none text-ink">{cart.count}</span>
              )}
            </Link>
          </div>
        </div>
      </div>

      <Drawer open={menu} onClose={() => setMenu(false)} side="left" title="Menu">
        <ul className="-mt-2">
          {LINKS.map((l) => (
            <li key={l.label} className="border-b border-line">
              <Link to={l.to} className={`block py-4 text-lg font-semibold ${l === active ? 'text-lime' : ''}`}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <ul className="mt-6 space-y-1 text-mute">
          <li><Link className="block py-2 hover:text-white" to={user ? '/account' : '/login'}>{user ? 'Your account' : 'Sign in'}</Link></li>
          <li><Link className="block py-2 hover:text-white" to="/account/wishlist">Your wishlist</Link></li>
          <li><Link className="block py-2 hover:text-white" to="/track">Track an order</Link></li>
          <li><Link className="block py-2 hover:text-white" to="/contact">Contact us</Link></li>
          <li><ThemeToggle label className="flex w-full items-center gap-3 py-2 hover:text-white" /></li>
          {user?.role === 'admin' && <li><Link className="block py-2 hover:text-white" to="/admin">Admin dashboard</Link></li>}
        </ul>
      </Drawer>
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </header>
  )
}
