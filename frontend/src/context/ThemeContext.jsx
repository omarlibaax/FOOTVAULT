import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext(null)
export const useTheme = () => useContext(ThemeContext)

/** Dark or light. index.html applies the saved choice before the first paint, so the page never flashes. */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#F6F7F5' : '#0B0D0D')
  }, [theme])
  // Other open tabs follow along
  useEffect(() => {
    const follow = (e) => { if (e.key === 'footvault_theme') setTheme(e.newValue === 'light' ? 'light' : 'dark') }
    window.addEventListener('storage', follow)
    return () => window.removeEventListener('storage', follow)
  }, [])
  const toggle = useCallback(() => setTheme((t) => {
    const next = t === 'light' ? 'dark' : 'light'
    try { localStorage.setItem('footvault_theme', next) } catch { /* private browsing: the choice lasts until reload */ }
    return next
  }), [])
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
