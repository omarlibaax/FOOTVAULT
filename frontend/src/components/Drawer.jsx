import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

/** Panel or dialog built on <dialog>, which handles focus, Escape and the backdrop. */
export default function Drawer({ open, onClose, title, side = 'right', children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const shape = {
    left: 'm-0 mr-auto h-dvh max-h-none w-[min(360px,88vw)] border-r',
    right: 'm-0 ml-auto h-dvh max-h-none w-[min(380px,92vw)] border-l',
    center: 'm-auto max-h-[90dvh] w-[min(480px,92vw)] rounded-sm border',
  }[side]
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={`max-w-none border-line bg-ink p-0 text-white backdrop:bg-black/70 ${shape}`}
    >
      {open && (
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close"><X size={20} /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
