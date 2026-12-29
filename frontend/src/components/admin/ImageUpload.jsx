import { useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { useToast } from '../../context/ToastContext.jsx'
import { productApi } from '../../services/api.js'
import { image } from '../../services/format.js'
import { squareImage } from '../../services/squareImage.js'

/** One image (`multiple` off, value is a path) or several (value is a list of paths). */
export default function ImageUpload({ label, hint, value, onChange, multiple, error }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const paths = multiple ? value : value ? [value] : []

  const upload = async (files) => {
    setBusy(true)
    const added = []
    try {
      for (const file of files) added.push((await productApi.uploadImage(await squareImage(file))).path)
    } catch (e) {
      toast.error(e.message)
    } finally {
      if (added.length) onChange(multiple ? [...value, ...added] : added[0])
      setBusy(false)
      input.current.value = ''
    }
  }

  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="text-[13px] text-faint">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        {paths.map((path) => (
          <div key={path} className="relative h-28 w-28 border border-line">
            <img src={image(path)} alt="" className="h-full w-full bg-[#fff] object-contain" />
            <button type="button" onClick={() => onChange(multiple ? value.filter((p) => p !== path) : '')} aria-label="Remove image" className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center bg-ink/80 hover:text-danger"><X size={16} /></button>
          </div>
        ))}
        {(multiple ? paths.length < 8 : !paths.length) && (
          <button type="button" disabled={busy} onClick={() => input.current.click()} className={`flex h-28 w-28 flex-col items-center justify-center gap-2 border border-dashed text-[13px] text-mute hover:border-lime hover:text-white ${error ? 'border-danger' : 'border-faint'}`}>
            <ImagePlus size={20} aria-hidden /> {busy ? 'Uploading…' : 'Upload'}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} hidden onChange={(e) => upload([...e.target.files])} aria-label={label} />
      {error && <p className="mt-1.5 text-[13px] text-danger">{error}</p>}
    </div>
  )
}
