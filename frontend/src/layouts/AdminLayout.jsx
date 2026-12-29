import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ExternalLink, LayoutDashboard, LogOut, Menu, MessageSquare, Package, Shirt, Tags, Users } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import Drawer from '../components/Drawer.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { orderApi, supportApi } from '../services/api.js'

const LINKS = [
  ['Dashboard', '/admin', LayoutDashboard],
  ['Orders', '/admin/orders', Package],
  ['Products', '/admin/products', Shirt],
  ['Categories', '/admin/categories', Tags],
  ['Customers', '/admin/customers', Users],
  ['Messages', '/admin/messages', MessageSquare],
]

function Nav({ waiting }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const item = 'flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-sm transition-colors'
  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <nav aria-label="Admin" className="space-y-1">
        {LINKS.map(([label, to, Icon]) => (
          <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `${item} ${isActive ? 'bg-raised font-semibold text-lime' : 'text-mute hover:bg-panel hover:text-white'}`}>
            <Icon size={18} strokeWidth={1.75} aria-hidden /> {label}
            {waiting[label] > 0 && <span className="ml-auto rounded-full bg-lime px-2 text-xs font-semibold leading-5 text-ink">{waiting[label]}<span className="sr-only"> waiting</span></span>}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-line pt-4">
        <p className="truncate px-3 pb-2 text-[13px] text-faint">{user.full_name}</p>
        <ThemeToggle label className={`${item} text-mute hover:text-white`} />
        <Link to="/" className={`${item} text-mute hover:text-white`}><ExternalLink size={18} strokeWidth={1.75} aria-hidden /> View store</Link>
        <button className={`${item} text-mute hover:text-white`} onClick={() => logout().then(() => navigate('/login'))}><LogOut size={18} strokeWidth={1.75} aria-hidden /> Sign out</button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const [waiting, setWaiting] = useState({ Orders: 0, Messages: 0 })
  // Orders that wait for approval and new messages: checked on every page, after each step and twice a minute.
  useEffect(() => {
    const set = (label, total) => setWaiting((w) => ({ ...w, [label]: total }))
    const count = () => {
      if (document.hidden) return
      orderApi.list({ scope: 'all', status: 'to_approve', per_page: 1 }).then((d) => set('Orders', d.pagination.total)).catch(() => {})
      supportApi.list({ scope: 'all', status: 'new', per_page: 1 }).then((d) => set('Messages', d.waiting)).catch(() => {})
    }
    count()
    const timer = setInterval(count, 30000)
    window.addEventListener('orders-changed', count)
    window.addEventListener('messages-changed', count)
    return () => { clearInterval(timer); window.removeEventListener('orders-changed', count); window.removeEventListener('messages-changed', count) }
  }, [pathname])
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line p-4 lg:flex">
        <div className="mb-8 px-3 pt-3"><Logo to="/admin" /></div>
        <Nav waiting={waiting} />
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-ink px-4 lg:hidden">
        <button className="icon-btn -ml-2" onClick={() => setOpen(true)} aria-label="Open admin menu"><Menu size={22} /></button>
        <Logo to="/admin" />
      </header>
      <Drawer open={open} onClose={() => setOpen(false)} side="left" title="Admin"><Nav waiting={waiting} /></Drawer>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10"><div className="mx-auto max-w-[1200px]"><Outlet /></div></main>
    </div>
  )
}
