import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { X } from 'lucide-react'
import ImageUpload from '../../components/admin/ImageUpload.jsx'
import PageHead from '../../components/admin/PageHead.jsx'
import Field from '../../components/Field.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useForm } from '../../hooks/useForm.js'
import { categoryApi, productApi } from '../../services/api.js'
import { PRODUCT_TYPES, SIZE_SETS, SURFACES } from '../../services/format.js'

const BLANK = {
  product_name: '', brand: '', product_type: 'Jersey', model: '', surface: '', sku: '', status: 'active', league: '', club_name: '', team_type: 'club', kit_type: 'Home', season: '26/27', description: '', price: '', sale_price: '',
  badge: '', is_featured: false, category_id: '', category_ids: [], main_image: '', hero_image: '', images: [],
  sizes: SIZE_SETS.Clothing.map((size) => ({ color: '', size, stock: 0 })),
}

function toForm(p) {
  return {
    ...p, sale_price: p.sale_price ?? '', badge: p.badge ?? '',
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

  useEffect(() => { if (product) setValues(toForm(product)) }, [product, setValues])

  if (error) return <LoadError error={error} />
  if (!data || (id && v.id !== product?.id)) return <Loading />
  const categories = data[0].categories

  const save = submit(async () => {
    const result = id ? await productApi.update(v) : await productApi.create(v)
    toast.success(result.message)
    navigate('/admin/products')
  })
  const setRow = (index, change) => set('sizes', v.sizes.map((row, i) => (i === index ? { ...row, ...change } : row)))
  const isJersey = v.product_type === 'Jersey'
  const extra = v.category_ids.filter((c) => c !== Number(v.category_id))

  return (
    <form noValidate onSubmit={save}>
      <PageHead title={id ? 'Edit product' : 'Add product'} back={['Products', '/admin/products']} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="card grid gap-4 p-5 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="Product name" placeholder="Barcelona Home Jersey" {...field('product_name')} />
            <Field label="Product type" as="select" {...field('product_type')}>{[...new Set([...PRODUCT_TYPES, v.product_type])].map((t) => <option key={t}>{t}</option>)}</Field>
            <Field label="Brand" placeholder="Adidas" {...field('brand')} />
            <Field label="Model" placeholder="Predator" {...field('model')} />
            <Field label="Playing surface" as="select" hint="For boots." {...field('surface')}><option value="">None</option>{SURFACES.map((s) => <option key={s}>{s}</option>)}</Field>
            <Field label="Product code (SKU)" hint="Leave empty to create one." {...field('sku')} />
            <Field label="League" placeholder="La Liga" {...field('league')} />
            <Field label="Club or national team" placeholder="Barcelona" {...field('club_name')} />
            <Field label="Team type" as="select" {...field('team_type')}>{!isJersey && <option value="">None</option>}<option value="club">Club</option><option value="national">National team</option></Field>
            <Field label="Jersey type" as="select" {...field('kit_type')}>{!isJersey && <option value="">None</option>}{['Home', 'Away', 'Third', 'Goalkeeper', 'Training'].map((k) => <option key={k}>{k}</option>)}</Field>
            <Field label="Season" placeholder="24/25" {...field('season')} />
            <Field className="sm:col-span-2" label="Description" as="textarea" rows={5} {...field('description')} />
          </section>
          <section className="card space-y-6 p-5">
            <h2 className="text-lg font-semibold">Images</h2>
            <ImageUpload label="Main image" hint="Square works best. JPG, PNG or WebP, up to 5 MB." value={v.main_image} onChange={(x) => set('main_image', x)} error={errors.main_image} />
            <ImageUpload label="More images" hint="Back, details or close-ups. Up to 8." multiple value={v.images} onChange={(x) => set('images', x)} error={errors.images} />
          </section>
          <section className="card p-5">
            <h2 className="text-lg font-semibold">Sizes and stock</h2>
            <p className="text-sm text-mute">Leave the color empty when there is only one.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(SIZE_SETS).map(([name, sizes]) => <button key={name} type="button" className="btn-line btn-sm" onClick={() => set('sizes', sizes.map((size) => v.sizes.find((r) => r.size === size) || { color: v.sizes[0]?.color || '', size, stock: 0 }))}>{name} sizes</button>)}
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
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Availability</h2>
            <Field label="Status" as="select" hint="Drafts are hidden from customers." {...field('status')}><option value="active">Active, for sale</option><option value="draft">Draft</option></Field>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Price</h2>
            <Field label="Price ($)" type="number" min="0" step="0.01" inputMode="decimal" {...field('price')} />
            <Field label="Discount price ($)" type="number" min="0" step="0.01" inputMode="decimal" hint="Leave empty for no discount. Discounted products appear under Sale." {...field('sale_price')} />
            <Field label="Badge" as="select" {...field('badge')}><option value="">No badge</option><option>New</option><option>Bestseller</option><option>Sale</option></Field>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Categories</h2>
            <Field label="Main category" as="select" {...field('category_id')}><option value="">Choose one</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}</Field>
            <fieldset>
              <legend className="mb-1 text-sm font-medium">Also show in</legend>
              {categories.filter((c) => c.id !== Number(v.category_id)).map((c) => (
                <label key={c.id} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-mute hover:text-white"><input type="checkbox" className="h-4 w-4 accent-lime" checked={extra.includes(c.id)} onChange={(e) => set('category_ids', e.target.checked ? [...extra, c.id] : extra.filter((x) => x !== c.id))} /> {c.category_name}</label>
              ))}
            </fieldset>
          </section>
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Homepage</h2>
            <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-4 w-4 accent-lime" checked={v.is_featured} onChange={(e) => set('is_featured', e.target.checked)} /><span>Show in the homepage slider<span className="block text-[13px] text-faint">The three newest ticked products are shown.</span></span></label>
            {v.is_featured && <ImageUpload label="Slider image" hint="Optional wide photo. The main image is used without one." value={v.hero_image} onChange={(x) => set('hero_image', x)} error={errors.hero_image} />}
          </section>
          <div className="flex gap-3">
            <button className="btn-lime flex-1" disabled={busy}>{id ? 'Save product' : 'Add product'}</button>
            <Link to="/admin/products" className="btn-line">Cancel</Link>
          </div>
        </div>
      </div>
    </form>
  )
}
