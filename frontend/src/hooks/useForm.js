import { useState } from 'react'
import { useToast } from '../context/ToastContext.jsx'

/** Form values, field errors from the API and a busy flag, in one place. */
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }
  const field = (name) => ({
    name,
    value: values[name] ?? '',
    error: errors[name],
    onChange: (e) => set(name, e.target.value),
  })
  const submit = (action) => async (event) => {
    event?.preventDefault()
    if (busy) return
    setBusy(true)
    setErrors({})
    try {
      await action(values)
    } catch (error) {
      setErrors(error.errors || {})
      toast.error(error.message, error)
      const first = Object.keys(error.errors || {})[0]
      if (first) setTimeout(() => document.querySelector(`[name="${first}"]`)?.focus(), 0)
    } finally {
      setBusy(false)
    }
  }
  return { values, setValues, set, field, errors, setErrors, busy, submit }
}
