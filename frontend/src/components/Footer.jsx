import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

const GROUPS = [
  ['Shop', [['All jerseys', '/shop'], ['Clubs', '/shop?team=club'], ['National teams', '/shop?team=national'], ['Sale', '/shop?sale=1']]],
  ['Orders', [['Track an order', '/track'], ['Your cart', '/cart'], ['Your account', '/account']]],
]

export default function Footer() {
  return (
    <footer className="mt-20">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-10 border-t border-line py-12 md:flex-row">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm text-mute">Football jerseys from the world’s biggest clubs and national teams.</p>
          </div>
          <div className="flex gap-16">
            {GROUPS.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <h2 className="text-sm font-semibold">{title}</h2>
                <ul className="mt-3 text-sm text-mute">
                  {links.map(([label, to]) => <li key={to}><Link className="block py-1.5 hover:text-lime" to={to}>{label}</Link></li>)}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <p className="border-t border-line py-6 text-[13px] text-faint">© {new Date().getFullYear()} FOOTVAULT</p>
      </div>
    </footer>
  )
}
