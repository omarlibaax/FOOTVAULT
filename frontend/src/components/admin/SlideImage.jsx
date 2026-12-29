import { useEffect, useRef, useState } from 'react'
import { image } from '../../services/format.js'
import { cutOut, MAX_STRENGTH } from '../../services/cutOut.js'

/**
 * The homepage slider picture. Its background is removed here, so it never shows as a box on the page.
 * `value` is the saved picture; `slide` is a new one ({ file, url }) that the form uploads when it is saved.
 */
export default function SlideImage({ value, main, slide, onChange, error }) {
  const input = useRef(null)
  const run = useRef(0)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  const make = async (source, from, strength) => {
    const mine = ++run.current
    setBusy(true)
    setProblem('')
    onChange({ busy: true })
    try {
      const cut = await cutOut(source, strength)
      if (mine === run.current) onChange({ ...cut, url: URL.createObjectURL(cut.file), source, from })
    } catch (e) {
      if (mine === run.current) { onChange(null); setProblem(e.message) }
    } finally {
      if (mine === run.current) setBusy(false)
    }
  }
  const useMain = async () => make(await fetch(image(main)).then((r) => r.blob()), 'main')

  // Without a picture of its own, the slide is made from the main image and follows it.
  useEffect(() => {
    if (main && (slide ? slide.from === 'main' : !value)) useMain()
  }, [main]) // eslint-disable-line react-hooks/exhaustive-deps

  const shown = slide?.url || (value && image(value))
  const canAdjust = slide?.file && slide.strength !== null
  return (
    <div>
      <p className="text-sm font-medium">Slider picture</p>
      <p className="text-[13px] text-faint">The background is removed for you. Dark and light mode:</p>
      <div className={`mt-2 grid grid-cols-2 border ${error ? 'border-danger' : 'border-line'}`} aria-busy={busy}>
        {['bg-[#0b0d0d]', 'bg-[#f6f7f5]'].map((tone) => (
          <div key={tone} className={`flex aspect-square items-center justify-center p-2 ${tone}`}>
            {busy ? <span className="text-[13px] text-[#7f888a]">Working…</span> : shown && <img src={shown} alt="" className="h-full w-full object-contain" />}
          </div>
        ))}
      </div>
      {canAdjust && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className="btn-line btn-sm" disabled={busy || slide.strength <= 0} onClick={() => make(slide.source, slide.from, slide.strength - 1)}>Remove less</button>
          <button type="button" className="btn-line btn-sm" disabled={busy || slide.strength >= MAX_STRENGTH} onClick={() => make(slide.source, slide.from, slide.strength + 1)}>Remove more</button>
        </div>
      )}
      {canAdjust && <p className="mt-1.5 text-[13px] text-faint">Background left over? Remove more. Part of the jersey missing? Remove less.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-line btn-sm" disabled={busy || !main} onClick={useMain}>Use main image</button>
        <button type="button" className="btn-line btn-sm" disabled={busy} onClick={() => input.current.click()}>Use another photo</button>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Slider picture" onChange={(e) => { const [file] = e.target.files; e.target.value = ''; if (file) make(file, 'file') }} />
      {(problem || error) && <p role="alert" className="mt-1.5 text-[13px] text-danger">{problem || error}</p>}
    </div>
  )
}
