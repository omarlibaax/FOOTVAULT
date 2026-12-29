import { useEffect, useState } from 'react'
import { SURFACES } from '../services/format.js'

function Checks({ title, name, options, selected, toggle }) {
  if (!options.length) return null
  return (
    <fieldset className="border-t border-line py-5">
      <legend className="float-left mb-3 w-full font-semibold">{title}</legend>
      <div className="clear-both max-h-60 space-y-1 overflow-y-auto pr-1">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-mute hover:text-white">
            <input type="checkbox" className="h-4 w-4 accent-lime" checked={selected.includes(String(o.value))} onChange={() => toggle(name, String(o.value))} />
            <span className="flex-1">{o.label}</span>
            {o.total !== undefined && <span className="text-xs text-faint">{o.total}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** `params` is the URL's query. `change({ key: value })` updates it; an empty value removes the key. */
export default function FilterPanel({ options, params, change }) {
  const list = (key) => (params.get(key) || '').split(',').filter(Boolean)
  const toggle = (key, value) => {
    const now = list(key)
    change({ [key]: (now.includes(value) ? now.filter((v) => v !== value) : [...now, value]).join(',') })
  }
  const [price, setPrice] = useState({ min: '', max: '' })
  const min = params.get('min_price') || ''
  const max = params.get('max_price') || ''
  useEffect(() => { setPrice({ min, max }) }, [min, max])

  const team = params.get('team')
  const names = (items) => items.map((t) => ({ value: t.name, label: t.name, total: t.total }))
  const picked = params.get('category') || ''
  const category = options.categories.find((c) => String(c.id) === picked || c.category_name === picked)?.category_name || ''
  // Leaving a category also drops choices that only make sense inside it.
  const setCategory = (value) => change({ category: value, type: '', size: '', surface: '', brand: '', league: '', club: '', team: '' })

  return (
    <div>
      <div className="pb-5">
        <label htmlFor="filter-category" className="mb-3 block font-semibold">Category</label>
        <select id="filter-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {options.categories.map((c) => <option key={c.id} value={c.category_name}>{c.category_name} ({c.total})</option>)}
        </select>
      </div>
      <fieldset className="border-t border-line py-5">
        <legend className="float-left mb-3 w-full font-semibold">Size</legend>
        <div className="clear-both flex max-h-60 flex-wrap gap-2 overflow-y-auto">
          {options.sizes.map((s) => {
            const on = list('size').includes(s)
            return <button key={s} type="button" aria-pressed={on} onClick={() => toggle('size', s)} className={`h-10 min-w-11 border px-2 text-sm font-medium transition-colors ${on ? 'border-lime bg-lime text-ink' : 'border-line hover:border-white'}`}>{s}</button>
          })}
        </div>
      </fieldset>
      <form
        className="border-t border-line py-5"
        onSubmit={(e) => { e.preventDefault(); change({ min_price: price.min, max_price: price.max }) }}
      >
        <p className="mb-3 font-semibold">Price</p>
        <div className="flex items-center gap-2">
          <input className="input !min-h-10 !px-2.5" type="number" min="0" step="any" inputMode="decimal" aria-label="Lowest price" placeholder={`$ ${Math.floor(options.price.min)}`} value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
          <span className="text-faint">to</span>
          <input className="input !min-h-10 !px-2.5" type="number" min="0" step="any" inputMode="decimal" aria-label="Highest price" placeholder={`$ ${Math.ceil(options.price.max)}`} value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
          <button className="btn-line btn-sm !min-h-10">Set</button>
        </div>
      </form>
      <label className="flex min-h-9 cursor-pointer items-center gap-3 border-t border-line py-5 font-semibold">
        <input type="checkbox" className="h-4 w-4 accent-lime" checked={params.get('sale') === '1'} onChange={(e) => change({ sale: e.target.checked ? '1' : '' })} />
        Sale items only
      </label>
      <Checks title="Brand" name="brand" options={names(options.brands)} selected={list('brand')} toggle={toggle} />
      <Checks title="Boots made for" name="surface" options={names(options.surfaces).map((o) => ({ ...o, label: SURFACES[o.value] }))} selected={list('surface')} toggle={toggle} />
      <Checks title="League" name="league" options={names(options.leagues)} selected={list('league')} toggle={toggle} />
      {team !== 'national' && <Checks title="Club" name="club" options={names(options.clubs)} selected={list('club')} toggle={toggle} />}
      {team !== 'club' && <Checks title="National team" name="club" options={names(options.national_teams)} selected={list('club')} toggle={toggle} />}
      <Checks title="Season" name="season" options={options.seasons.map((s) => ({ value: s, label: s }))} selected={list('season')} toggle={toggle} />
    </div>
  )
}
