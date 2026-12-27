import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'

/** Calls onSearch shortly after typing stops. */
export default function SearchBox({ onSearch, placeholder }) {
  const [term, setTerm] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => onSearch(term.trim()), 300)
    return () => clearTimeout(timer)
  }, [term, onSearch])
  return (
    <div role="search" className="relative w-full sm:w-72">
      <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
      <input className="input !pl-10" type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  )
}
