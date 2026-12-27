import { SIZES } from '../services/format.js'

/** All five sizes are shown; the ones without stock cannot be chosen. */
export default function SizePicker({ sizes, value, onChange, small, label = 'Size' }) {
  const stock = Object.fromEntries(sizes.map((s) => [s.size, s.stock]))
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap ${small ? 'gap-1.5 sm:gap-2' : 'gap-2.5'}`}>
      {SIZES.map((size) => {
        const out = !stock[size]
        return (
          <button
            key={size}
            type="button"
            disabled={out}
            aria-pressed={value === size}
            aria-label={out ? `${size}, sold out` : size}
            title={out ? 'Sold out' : undefined}
            onClick={() => onChange(value === size && small ? null : size)}
            className={`border font-medium transition-colors ${small ? 'h-7 min-w-7 px-1 text-[11px] sm:min-w-8' : 'h-12 min-w-14 px-3 text-sm'} ${
              value === size ? 'border-lime bg-lime text-ink'
                : out ? 'cursor-not-allowed border-line text-faint/50 line-through'
                  : 'border-line text-white hover:border-white'}`}
          >
            {size}
          </button>
        )
      })}
    </div>
  )
}
