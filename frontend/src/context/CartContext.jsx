import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ApiError, cartApi } from '../services/api.js'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

const EMPTY = { items: [], count: 0, subtotal: 0, shipping: 0, total: 0, free_shipping_over: 0, shipping_districts: {} }
const KEY = 'kickzone_cart'

/** Guests keep only product, size and quantity in the browser. Prices always come from the server. */
const guestCart = {
  read() {
    try {
      const items = JSON.parse(localStorage.getItem(KEY))
      return Array.isArray(items) ? items : []
    } catch {
      return []
    }
  },
  write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items.map(({ product_id, color, size, quantity }) => ({ product_id, color: color || '', size, quantity }))))
    } catch { /* storage is blocked: the cart lasts until the page closes */ }
  },
}
const same = (a, b) => a.product_id === b.product_id && a.size === b.size && (a.color || '') === (b.color || '')

export function CartProvider({ children }) {
  const { user, ready } = useAuth()
  const [cart, setCart] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const userId = user?.id

  const refresh = useCallback(async () => {
    const saved = guestCart.read()
    if (userId) {
      if (!saved.length) return setCart(await cartApi.get())
      guestCart.write([]) // cleared first so the same items are never merged twice
      try {
        setCart(await cartApi.merge(saved))
      } catch (error) {
        guestCart.write(saved)
        throw error
      }
    } else {
      setCart(saved.length ? await cartApi.quote(saved) : EMPTY)
    }
  }, [userId])

  useEffect(() => {
    if (!ready) return
    setLoading(true)
    refresh().catch(() => {}).finally(() => setLoading(false))
  }, [ready, refresh])

  /** Guests: ask the server to check the new cart before keeping it. */
  const guestChange = useCallback(async (items, changed) => {
    const next = items.length ? await cartApi.quote(items) : EMPTY
    const problem = changed && next.items.find((l) => same(l, changed))?.problem
    if (problem) throw new ApiError(problem, 409)
    guestCart.write(next.items)
    setCart(next)
  }, [])

  const value = useMemo(() => ({
    cart,
    loading,
    refresh,
    setCart,
    async add(line) {
      if (userId) return setCart(await cartApi.add(line))
      const items = guestCart.read()
      const existing = items.find((l) => same(l, line))
      const quantity = (existing?.quantity || 0) + line.quantity
      if (quantity > 10) throw new ApiError('You can buy up to 10 of one size.', 409)
      return guestChange([...items.filter((l) => !same(l, line)), { ...line, quantity }], line)
    },
    async update(line) {
      if (userId) return setCart(await cartApi.update(line))
      return guestChange(guestCart.read().map((l) => (same(l, line) ? line : l)), line)
    },
    async remove(line) {
      if (userId) return setCart(await cartApi.remove({ product_id: line.product_id, color: line.color, size: line.size }))
      return guestChange(guestCart.read().filter((l) => !same(l, line)))
    },
    clear() {
      guestCart.write([])
      setCart(EMPTY)
    },
  }), [cart, loading, refresh, userId, guestChange])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
