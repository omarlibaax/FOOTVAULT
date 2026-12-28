import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { notificationApi } from '../services/api.js'
import { useAuth } from './AuthContext.jsx'
import { useToast } from './ToastContext.jsx'

const NotificationContext = createContext(null)
export const useNotifications = () => useContext(NotificationContext)
const EMPTY = { unread: 0, notifications: null }

/** In-app notifications, checked every 20 seconds while the page is in view. */
export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const toast = useToast()
  const [state, setState] = useState(EMPTY)
  const newest = useRef(null)
  const userId = user?.id

  const refresh = useCallback(async () => {
    try {
      const next = await notificationApi.list()
      const top = next.notifications[0]
      // Only announce what arrived after the first look
      if (newest.current !== null && top && top.id > newest.current && !top.is_read) toast.success(`${top.title}. ${top.message}`)
      newest.current = top?.id ?? 0
      setState(next)
    } catch { /* the next check tries again */ }
  }, [toast])

  useEffect(() => {
    setState(EMPTY)
    newest.current = null
    if (!userId) return undefined
    refresh()
    const look = () => { if (!document.hidden) refresh() }
    const timer = setInterval(look, 20000)
    document.addEventListener('visibilitychange', look)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look) }
  }, [userId, refresh])

  const markRead = useCallback(async (id) => {
    await notificationApi.read(id ? { id } : { all: true })
    await refresh()
  }, [refresh])

  const value = useMemo(() => ({ ...state, refresh, markRead }), [state, refresh, markRead])
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}
