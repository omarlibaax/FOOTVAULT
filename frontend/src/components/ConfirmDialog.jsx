import { useState } from 'react'
import Drawer from './Drawer.jsx'
import { useToast } from '../context/ToastContext.jsx'

/** `ask` is null (closed) or { title, text, confirm, action }. `good` is for steps that remove nothing. */
export default function ConfirmDialog({ ask, onClose }) {
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const run = async () => {
    setBusy(true)
    try {
      await ask.action()
      onClose()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Drawer open={!!ask} onClose={onClose} side="center" title={ask?.title || ''}>
      <p className="text-mute">{ask?.text}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-line" onClick={onClose}>{ask?.keep || 'Keep it'}</button>
        <button className={ask?.good ? 'btn-lime' : 'btn-danger'} onClick={run} disabled={busy}>{ask?.confirm}</button>
      </div>
    </Drawer>
  )
}
