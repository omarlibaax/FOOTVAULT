import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { wishlistApi } from '../services/api.js'
import { useAuth } from './AuthContext.jsx'
import { useToast } from './ToastContext.jsx'

const WishlistContext = createContext(null)
export const useWishlist = () => useContext(WishlistContext)

/** Saved products belong to an account, so guests are asked to sign in first. */
export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const userId = user?.id

  useEffect(() => {
    if (!userId) { setProducts([]); return }
    let current = true
    setLoading(true)
    wishlistApi.list().then((d) => current && setProducts(d.products)).catch(() => {}).finally(() => current && setLoading(false))
    return () => { current = false }
  }, [userId])

  const toggle = useCallback(async (product) => {
    if (!userId) {
      toast.error('Sign in to save products to your wishlist.')
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    const saved = products.some((p) => p.id === product.id)
    try {
      const result = await (saved ? wishlistApi.remove(product.id) : wishlistApi.add(product.id))
      setProducts((list) => (saved ? list.filter((p) => p.id !== product.id) : [product, ...list]))
      toast.success(result.message)
    } catch (error) {
      toast.error(error.message)
    }
  }, [userId, products, toast, navigate, location])

  const value = useMemo(() => ({ products, loading, toggle, has: (id) => products.some((p) => p.id === id) }), [products, loading, toggle])
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}
