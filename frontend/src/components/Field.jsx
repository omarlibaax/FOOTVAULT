import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/** Label, control, hint and error, connected for screen readers. */
export default function Field({ label, error, hint, as: Control = 'input', className = '', children, ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = props.type === 'password'
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Control
          id={id}
          className={`input ${isPassword ? 'pr-12' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
          {...(isPassword && visible ? { type: 'text' } : {})}
        >
          {children}
        </Control>
        {isPassword && (
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-faint hover:text-white">
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error ? <p id={`${id}-error`} className="mt-1.5 text-[13px] text-danger">{error}</p>
        : hint && <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-faint">{hint}</p>}
    </div>
  )
}
