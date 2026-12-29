import { rememberProblem } from '../services/contact.js'

const base = import.meta.env.BASE_URL

/** Takes the customer and the error they just saw to the Contact us page. A plain link, so it works even when the app has failed. */
export default function HelpLink({ error, className = 'btn-line' }) {
  const path = window.location.pathname.slice(base.length)
  if (path.startsWith('admin') || path.startsWith('contact')) return null
  return <a className={className} href={`${base}contact?problem=1`} onClick={() => rememberProblem(error)}>Get help</a>
}
