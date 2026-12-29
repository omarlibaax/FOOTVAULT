import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import HelpLink from '../components/HelpLink.jsx'

const ToastContext = createContext(null)
export const useToast = () => useContext(ToastContext)

let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const show = useCallback((message, kind, action) => {
    const id = nextId++
    setToasts((t) => [...t.slice(-2), { id, message, kind, action }])
    setTimeout(() => dismiss(id), action && kind === 'error' ? 12000 : kind === 'error' ? 6500 : 4000)
  }, [dismiss])
  const api = useMemo(() => ({
    success: (message, action) => show(message, 'success', action),
    // When the shop itself failed (not a form mistake), the customer can report it from here.
    error: (message, cause) => show(message, 'error', cause && (cause.status === 0 || cause.status >= 500) && <HelpLink error={cause} className="link" />),
  }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-sm border border-line bg-raised p-3.5 text-sm shadow-xl shadow-black/15 dark:shadow-black/50">
            {t.kind === 'error'
              ? <CircleAlert size={18} className="mt-0.5 shrink-0 text-danger" aria-hidden />
              : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime" aria-hidden />}
            <p className="min-w-0 flex-1">{t.message} {t.action}</p>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss message" className="text-faint hover:text-white"><X size={16} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
