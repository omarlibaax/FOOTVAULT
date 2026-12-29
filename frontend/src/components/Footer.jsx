import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import { CONTACT } from '../services/contact.js'

const GROUPS = [
  ['Shop', [['All products', '/shop'], ['Jerseys', '/shop?type=Jersey'], ['Clubs', '/shop?team=club'], ['National teams', '/shop?team=national'], ['Boots', '/shop?category=Football+Boots'], ['Referee equipment', '/shop?category=Referee+Equipment'], ['Sale', '/shop?sale=1']]],
  ['Orders', [['Track an order', '/track'], ['Your cart', '/cart'], ['Your wishlist', '/account/wishlist'], ['Your account', '/account'], ['Contact us', '/contact']]],
]

export default function Footer() {
  return (
    <footer className="mt-20">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-10 border-t border-line py-12 md:flex-row">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm text-mute">Football jerseys, boots, referee equipment and training gear.</p>
            <address className="mt-4 space-y-1.5 text-sm not-italic text-mute">
              <a className="block hover:text-lime" href={`tel:${CONTACT.phoneLink}`}>{CONTACT.phone}</a>
              <a className="block break-words hover:text-lime" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <p>{CONTACT.place}</p>
            </address>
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
        <p className="border-t border-line py-6 text-[13px] text-faint">© {new Date().getFullYear()} KICKZONE. University course demonstration: EVC Plus Demo and Waafi Demo payments are simulated and no real money is taken.</p>
      </div>
    </footer>
  )
}
