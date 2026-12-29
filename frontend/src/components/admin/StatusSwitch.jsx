import { useState } from 'react'
import { useToast } from '../../context/ToastContext.jsx'
import { productApi } from '../../services/api.js'

const OPTIONS = [['active', 'Active', 'bg-lime text-ink'], ['draft', 'Draft', 'bg-warn text-page']]

/** Active and Draft side by side. The filled one is the product's state now; press the other to change it. */
export default function StatusSwitch({ product, onChange }) {
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const choose = async (status) => {
    if (status === product.status) return
    setBusy(true)
    try {
      const result = await productApi.setStatus(product.id, status)
      onChange(result.data.product)
      toast.success(result.message)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div role="group" aria-label={`Status of ${product.product_name}`} className={`inline-flex rounded-sm border border-line ${busy ? 'opacity-60' : ''}`}>
      {OPTIONS.map(([status, label, on]) => (
        <button key={status} type="button" disabled={busy} aria-pressed={product.status === status} onClick={() => choose(status)} className={`min-h-9 px-3 text-[13px] font-medium transition-colors ${product.status === status ? on : 'text-mute hover:text-white'}`}>{label}</button>
      ))}
    </div>
  )
}
