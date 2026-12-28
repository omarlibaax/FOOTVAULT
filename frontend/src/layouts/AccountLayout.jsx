import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const TABS = [['Orders', '/account'], ['Notifications', '/account/notifications'], ['Wishlist', '/account/wishlist'], ['Profile', '/account/profile'], ['Password', '/account/password']]

export default function AccountLayout() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const signOut = async () => {
    try {
      await logout()
      navigate('/')
      toast.success('You are signed out.')
    } catch (error) {
      toast.error(error.message)
    }
  }
  return (
    <div className="wrap py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight">Your account</h1>
          <p className="mt-1 truncate text-mute">{user.full_name}, {user.email}</p>
        </div>
        <div className="flex gap-3">
          {user.role === 'admin' && <Link to="/admin" className="btn-line">Admin dashboard</Link>}
          <button onClick={signOut} className="btn-line">Sign out</button>
        </div>
      </div>
      <nav aria-label="Account" className="mt-8 flex gap-7 overflow-x-auto border-b [scrollbar-width:none] border-line">
        {TABS.map(([label, to]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `border-b-2 py-3 text-sm ${isActive ? 'border-lime font-semibold' : 'border-transparent text-mute hover:text-white'}`}>{label}</NavLink>
        ))}
      </nav>
      <div className="mt-8"><Outlet /></div>
    </div>
  )
}
