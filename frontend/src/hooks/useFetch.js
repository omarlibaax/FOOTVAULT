import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Load data when `deps` change. Old data stays on screen while new data loads,
 * and answers that arrive out of order are ignored.
 */
export function useFetch(load, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const latest = useRef(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async () => {
    const id = ++latest.current
    setState((s) => ({ ...s, loading: true }))
    try {
      const data = await load()
      if (id === latest.current) setState({ data, error: null, loading: false })
    } catch (error) {
      if (id === latest.current) setState({ data: null, error, loading: false })
    }
  }, deps)
  useEffect(() => {
    run()
    return () => { latest.current++ }
  }, [run])
  const setData = useCallback((data) => setState((s) => ({ ...s, data })), [])
  return { ...state, reload: run, setData }
}
