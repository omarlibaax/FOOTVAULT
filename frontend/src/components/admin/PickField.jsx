import { useState } from 'react'
import Field from '../Field.jsx'

const OTHER = '\0other'

/** A list to choose from, with "Other" for anything that is not in it. `onChange` gets the value itself. */
export default function PickField({ label, value, options, onChange, empty = 'Choose one', error, hint, name, ...props }) {
  const [typing, setTyping] = useState(false)
  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  // A value saved earlier that is not in the list stays selectable.
  if (value && !typing && !items.some((o) => o.value === value)) items.unshift({ value, label: value })

  const choose = (e) => {
    const other = e.target.value === OTHER
    setTyping(other)
    onChange(other ? '' : e.target.value)
  }
  // "nike" typed by hand becomes the "Nike" of the list, so the shop never shows a brand or club twice.
  const tidy = () => {
    const known = items.find((o) => o.value.toLowerCase() === value.trim().toLowerCase())
    if (known) { onChange(known.value); setTyping(false) }
  }

  return (
    <div {...props}>
      <Field label={label} as="select" name={typing ? undefined : name} value={typing ? OTHER : value} onChange={choose} error={typing ? undefined : error} hint={typing ? undefined : hint}>
        <option value="">{empty}</option>
        {items.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        <option value={OTHER}>Other, not in the list…</option>
      </Field>
      {typing && <Field className="mt-3" label={`${label}: write it`} name={name} value={value} onChange={(e) => onChange(e.target.value)} onBlur={tidy} error={error} autoFocus />}
    </div>
  )
}
