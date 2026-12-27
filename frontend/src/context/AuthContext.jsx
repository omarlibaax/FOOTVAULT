import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, setCsrfToken, setSignedOutHandler } from '../services/api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  const accept = useCallback((result) => {
    setCsrfToken(result.csrf_token)
    if (result.user) setUser(result.user)
    return result.user
  }, [])

  useEffect(() => {
    setSignedOutHandler(() => setUser(null))
    authApi.me().then(accept).catch(() => {}).finally(() => setReady(true))
  }, [accept])

  const value = useMemo(() => ({
    user,
    ready,
    setUser,
    login: (form) => authApi.login(form).then(accept),
    register: (form) => authApi.register(form).then(accept),
    logout: async () => {
      setCsrfToken((await authApi.logout()).csrf_token)
      setUser(null)
    },
  }), [user, ready, accept])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
