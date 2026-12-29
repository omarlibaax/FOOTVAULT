import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { X } from 'lucide-react'
import ImageUpload from '../../components/admin/ImageUpload.jsx'
import PageHead from '../../components/admin/PageHead.jsx'
import PickField from '../../components/admin/PickField.jsx'
import SlideImage from '../../components/admin/SlideImage.jsx'
import Field from '../../components/Field.jsx'
import ProductCard from '../../components/ProductCard.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useForm } from '../../hooks/useForm.js'
import { ApiError, categoryApi, productApi } from '../../services/api.js'
import { BRANDS, categoriesFor, CURRENT_SEASON, GROUNDS, jerseyName, LEAGUES, NATIONAL, NATIONS, PRODUCT_TYPES, SEASONS, SIZE_SETS, sizesFor } from '../../services/catalog.js'
import { discount } from '../../services/format.js'

const NO_TEAM = { league: '', club_name: '', team_type: '', kit_type: '', season: '' }
const JERSEY = { ...NO_TEAM, team_type: 'club', kit_type: 'Home', season: CURRENT_SEASON }
const emptyRows = (type) => sizesFor(type).map((size) => ({ color: '', size, stock: 0 }))

const BLANK = {
  product_name: '', brand: '', product_type: 'Jersey', model: '', surface: '', sku: '', status: 'active', ...JERSEY, description: '', price: '', sale_price: '',
  badge: '', is_featured: false, category_id: '', category_ids: [], main_image: '', hero_image: '', images: [],
  sizes: emptyRows('Jersey'),
}

function toForm(p) {
  return {
    ...p, sale_price: p.sale_price ?? '', badge: p.badge === 'Sale' ? '' : p.badge ?? '',
    surface: p.surface ?? '', team_type: p.team_type ?? '', kit_type: p.kit_type ?? '', sku: p.sku ?? '',
  }
}

export default function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data, error } = useFetch(() => Promise.all([categoryApi.list(), id ? productApi.show(id) : null]), [id])
  const { values: v, setValues, set, field, errors, busy, submit } = useForm(BLANK)
  const product = data?.[1]?.product

  const [nextCode, setNextCode] = useState('')
  const [picks, setPicks] = useState(0)
  const [slide, setSlide] = useState(null)

  useEffect(() => { if (product) setValues(toForm(product)) }, [product, setValues])
  useEffect(() => {
    if (id) return undefined
    let current = true
    productApi.nextCode(v.product_type).then((d) => current && setNextCode(d.sku)).catch(() => current && setNextCode(''))
    return () => { current = false }
  }, [id, v.product_type])

  if (error) return <LoadError error={error} />
  if (!data || (id && v.id !== product?.id)) return <Loading />
  const categories = data[0].categories
  const suggested = (p) => categoriesFor(p).map((name) => categories.find((c) => c.category_name === name)?.id).filter(Boolean)

  /** Change what the product is. Its name, categories and empty sizes follow, unless the admin already set them by hand. */
  const change = (patch) => setValues((old) => {
    const now = { ...old, ...patch }
    if (now.product_type === 'Jersey') now.product_name = jerseyName(now)
    const [was, will] = [suggested(old), suggested(now)]
    if (!Number(old.category_id) || Number(old.category_id) === was[0]) {
      now.category_id = will[0] || ''
      now.category_ids = [...new Set([...will, ...old.category_ids.filter((c) => !was.includes(c))])]
    }
    return now
  })
  const changeType = (type) => {
    const untouched = v.sizes.every((r) => !Number(r.stock) && !r.color)
    change({
      product_type: type,
      ...(type === 'Jersey' ? JERSEY : { ...NO_TEAM, product_name: v.product_type === 'Jersey' ? '' : v.product_name }),
      ...(type === 'Boots' ? {} : { surface: '', model: '' }),
      ...(untouched ? { sizes: emptyRows(type) } : {}),
    })
    setPicks((n) => n + 1)
  }
  const changeTeam = (patch) => { change(patch); setPicks((n) => n + 1) }

  const save = submit(async () => {
    const main = Number(v.category_id) ? {} : { category_id: suggested(v)[0] || '', category_ids: suggested(v) }
    const extraValues = {}
    if (isJersey && v.is_featured) {
      if (slide?.busy) throw new Error('The slider picture is still being prepared. Try again in a moment.')
      if (!slide && !v.hero_image) throw new ApiError('Add a slider picture, or untick the homepage slider.', 422, { errors: { hero_image: 'Add a picture on a plain background, or untick the slider.' } })
      if (slide) extraValues.hero_image = (await productApi.uploadImage(slide.file)).path
    }
    const result = id ? await productApi.update({ ...v, ...extraValues }) : await productApi.create({ ...v, ...main, ...extraValues, sku: '' })
    toast.success(result.message)
    navigate('/admin/products')
  })
  const setRow = (index, change) => set('sizes', v.sizes.map((row, i) => (i === index ? { ...row, ...change } : row)))
  const isJersey = v.product_type === 'Jersey'
  const isNational = v.team_type === 'national'
  const mainCategory = Number(v.category_id) || suggested(v)[0]
  const extra = (v.category_ids.length ? v.category_ids : suggested(v)).filter((c) => c !== mainCategory)
  const pick = (name) => ({ name, value: v[name] ?? '', error: errors[name], onChange: (value) => set(name, value) })
  const off = discount(Number(v.price), Number(v.sale_price))
  const stock = v.sizes.reduce((n, r) => n + (Number(r.stock) || 0), 0)
  const label = v.badge || (id ? product.badges.find((b) => !b.startsWith('-')) : 'New')
  const card = {
    ...v, id: Number(id) || 0, product_name: v.product_name || 'Product name', club_name: v.club_name || 'Team', review_count: 0, stock,
    price: Number(v.price) || 0, sale_price: off ? Number(v.sale_price) : null, final_price: Number(off ? v.sale_price : v.price) || 0,
    colors: [...new Set(v.sizes.map((r) => r.color).filter(Boolean))], badges: [off && `-${off}%`, label].filter(Boolean),
  }

  return (
    <form noValidate onSubmit={save}>
      <PageHead title={id ? 'Edit product' : 'Add product'} back={['Products', '/admin/products']} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="card grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Product type" as="select" name="product_type" value={v.product_type} error={errors.product_type} onChange={(e) => changeType(e.target.value)}>{[...new Set([...PRODUCT_TYPES, v.product_type])].map((t) => <option key={t}>{t}</option>)}</Field>
            <PickField key={`brand-${product?.id}`} label="Brand" options={BRANDS} empty="No brand" {...pick('brand')} />
            {isJersey ? (
              <>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-1.5 text-sm font-medium">Whose jersey is it?</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {[['club', 'Club'], ['national', 'National team']].map(([value, text]) => (
                      <label key={value} className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 border px-3 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime ${v.team_type === value ? 'border-lime text-lime' : 'border-line text-mute hover:border-faint'}`}>
                        <input type="radio" name="team_type" className="h-4 w-4 accent-lime" checked={v.team_type === value} onChange={() => changeTeam({ team_type: value, league: value === 'national' ? NATIONAL : '', club_name: '' })} /> {text}
                      </label>
                    ))}
                  </div>
                  {errors.team_type && <p className="mt-1.5 text-[13px] text-danger">{errors.team_type}</p>}
                </fieldset>
                {!isNational && <PickField key={`league-${picks}`} label="League" options={Object.keys(LEAGUES)} {...pick('league')} onChange={(league) => change({ league, club_name: league === v.league ? v.club_name : '' })} />}
                <PickField key={`team-${picks}-${isNational}`} label={isNational ? 'Which country?' : 'Which club?'} options={isNational ? NATIONS : LEAGUES[v.league] || Object.values(LEAGUES).flat().sort()} {...pick('club_name')} onChange={(club_name) => change({ club_name, ...(!isNational && !v.league ? { league: Object.keys(LEAGUES).find((l) => LEAGUES[l].includes(club_name)) || '' } : {}) })} />
                <Field label="Jersey type" as="select" name="kit_type" value={v.kit_type} error={errors.kit_type} onChange={(e) => change({ kit_type: e.target.value })}>{['Home', 'Away', 'Third', 'Goalkeeper', 'Training'].map((k) => <option key={k}>{k}</option>)}</Field>
                <PickField key={`season-${picks}`} label="Season" options={SEASONS} {...pick('season')} onChange={(season) => change({ season })} />
                <p className="text-sm text-mute sm:col-span-2">Name in the shop: <strong className="font-semibold text-white">{v.product_name || 'choose a team first'}</strong></p>
              </>
            ) : <Field className="sm:col-span-2" label="Product name" placeholder={v.product_type === 'Socks' ? 'Nike Strike Crew Socks' : 'What customers will read'} {...field('product_name')} />}
            {v.product_type === 'Boots' && (
              <>
                <Field label="Model" placeholder="Predator" {...field('model')} />
                <Field label="Which ground are they for?" as="select" hint="The studs under the boot decide this. It is usually on the box." {...field('surface')}><option value="">Not known</option>{GROUNDS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}</Field>
              </>
            )}
            <p className="text-sm text-mute sm:col-span-2">Product code: <strong className="font-semibold text-white">{id ? v.sku : nextCode || '…'}</strong>{!id && ' (made for you, next in line)'}</p>
            <Field className="sm:col-span-2" label="Description" as="textarea" rows={5} {...field('description')} />
          </section>
          <section className="card space-y-6 p-5">
            <h2 className="text-lg font-semibold">Images</h2>
            <ImageUpload label="Main image" hint="Any shape works: the whole product is centred on a square. JPG, PNG or WebP." value={v.main_image} onChange={(x) => set('main_image', x)} error={errors.main_image} />
            <ImageUpload label="More images" hint="Back, details or close-ups. Up to 8." multiple value={v.images} onChange={(x) => set('images', x)} error={errors.images} />
          </section>
          <section className="card p-5">
            <h2 className="text-lg font-semibold">Sizes and stock</h2>
            <p className="text-sm text-mute">Leave the color empty when there is only one.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(SIZE_SETS).map(([name, sizes]) => <button key={name} type="button" className="btn-line btn-sm" onClick={() => set('sizes', sizes.map((size) => v.sizes.find((r) => r.size === size) || { color: v.sizes[0]?.color || '', size, stock: 0 }))}>{name}</button>)}
            </div>
            <div className="mt-4 space-y-2">
              {v.sizes.map((row, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
                  <input className="input" aria-label={`Color, row ${i + 1}`} placeholder="Color" value={row.color} onChange={(e) => setRow(i, { color: e.target.value })} />
                  <input className="input" aria-label={`Size, row ${i + 1}`} placeholder="Size" value={row.size} onChange={(e) => setRow(i, { size: e.target.value })} />
                  <input className="input" type="number" min="0" step="1" aria-label={`Stock, row ${i + 1}`} placeholder="Stock" value={row.stock} onChange={(e) => setRow(i, { stock: e.target.value })} />
                  <button type="button" className="icon-btn hover:!text-danger" aria-label={`Remove row ${i + 1}`} onClick={() => set('sizes', v.sizes.filter((_, n) => n !== i))}><X size={17} /></button>
                </div>
              ))}
              <button type="button" className="btn-line btn-sm" onClick={() => set('sizes', [...v.sizes, { color: v.sizes.at(-1)?.color || '', size: '', stock: 0 }])}>Add a row</button>
            </div>
            {errors.sizes && <p className="mt-2 text-[13px] text-danger">{errors.sizes}</p>}
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-semibold">In the shop</h2>
            {v.main_image ? <div inert="" className="mx-auto max-w-[260px]"><ProductCard product={card} /></div> : <p className="text-sm text-mute">Add a main image to see the product card.</p>}
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Availability</h2>
            <Field label="Status" as="select" hint="Drafts are hidden from customers." {...field('status')}><option value="active">Active, for sale</option><option value="draft">Draft</option></Field>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Price</h2>
            <Field label="Price ($)" type="number" min="0" step="0.01" inputMode="decimal" {...field('price')} />
            <Field label="Discount price ($)" type="number" min="0" step="0.01" inputMode="decimal" hint={off ? `Customers see a -${off}% badge, and the product appears under Sale.` : 'Leave empty for no discount. The discount badge is added for you.'} {...field('sale_price')} />
            <Field label="Badge" as="select" hint="Automatic: New for the 12 latest products, Bestseller for the most sold." {...field('badge')}><option value="">Automatic</option><option value="New">Always New</option><option value="Bestseller">Always Bestseller</option></Field>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Categories</h2>
            <Field label="Main category" as="select" {...field('category_id')} value={mainCategory || ''}><option value="">Choose one</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}</Field>
            <fieldset>
              <legend className="mb-1 text-sm font-medium">Also show in</legend>
              {categories.filter((c) => c.id !== mainCategory).map((c) => (
                <label key={c.id} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-mute hover:text-white"><input type="checkbox" className="h-4 w-4 accent-lime" checked={extra.includes(c.id)} onChange={(e) => set('category_ids', e.target.checked ? [...extra, c.id] : extra.filter((x) => x !== c.id))} /> {c.category_name}</label>
              ))}
            </fieldset>
          </section>
          {isJersey && (
            <section className="card space-y-4 p-5">
              <h2 className="text-lg font-semibold">Homepage</h2>
              <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-4 w-4 accent-lime" checked={v.is_featured} onChange={(e) => { set('is_featured', e.target.checked); setSlide(null) }} /><span>Show in the homepage slider<span className="block text-[13px] text-faint">The slider holds the 10 newest ticked jerseys.</span></span></label>
              {v.is_featured && <SlideImage value={v.hero_image} main={v.main_image} slide={slide} onChange={setSlide} error={errors.hero_image} />}
            </section>
          )}
          <div className="flex gap-3">
            <button className="btn-lime flex-1" disabled={busy}>{id ? 'Save product' : 'Add product'}</button>
            <Link to="/admin/products" className="btn-line">Cancel</Link>
          </div>
        </div>
      </div>
    </form>
  )
}
