import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

/** Icon button in the header; with `label` a full row for menus. */
export default function ThemeToggle({ label = false, className = '' }) {
  const { theme, toggle } = useTheme()
  const text = theme === 'light' ? 'Dark mode' : 'Light mode'
  const Icon = theme === 'light' ? Moon : Sun
  return (
    <button type="button" onClick={toggle} aria-label={label ? undefined : `Switch to ${text.toLowerCase()}`} title={label ? undefined : text} className={label ? className : `icon-btn ${className}`}>
      <Icon size={label ? 18 : 20} strokeWidth={1.75} aria-hidden /> {label && text}
    </button>
  )
}
