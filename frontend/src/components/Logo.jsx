import { Link } from 'react-router-dom'

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex shrink-0 items-center gap-3 max-[379px]:gap-2" aria-label="KICKZONE home">
      <svg viewBox="0 0 22 16" className="h-4 w-[22px] fill-white" aria-hidden>
        <path d="M0 0h22l-2.200 4H2.200zM4 6h14l-2.200 4H6.200zM8 12h6l-3 4z" />
      </svg>
      <span className="font-logo text-[13px] font-bold tracking-[0.12em] text-white max-[379px]:text-[10px] max-[379px]:tracking-normal">KICKZONE</span>
    </Link>
  )
}
