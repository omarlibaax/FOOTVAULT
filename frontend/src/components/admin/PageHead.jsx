import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useTitle } from '../../hooks/useTitle.js'

export default function PageHead({ title, text, back, children }) {
  useTitle(`${title} (admin)`)
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && <Link to={back[1]} className="mb-2 inline-flex items-center gap-1 text-sm text-mute hover:text-white"><ChevronLeft size={16} aria-hidden /> {back[0]}</Link>}
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-mute">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  )
}
