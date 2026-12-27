import { Minus, Plus } from 'lucide-react'

export default function QuantityStepper({ value, onChange, max = 10, disabled, small, label = 'Quantity' }) {
  const box = small ? 'h-10 w-10' : 'h-12 w-12'
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-line">
      <button type="button" className={`${box} inline-flex items-center justify-center hover:text-lime disabled:opacity-30`} disabled={disabled || value <= 1} onClick={() => onChange(value - 1)} aria-label="One fewer"><Minus size={16} /></button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${box} inline-flex items-center justify-center hover:text-lime disabled:opacity-30`} disabled={disabled || value >= Math.min(10, max)} onClick={() => onChange(value + 1)} aria-label="One more"><Plus size={16} /></button>
    </div>
  )
}
