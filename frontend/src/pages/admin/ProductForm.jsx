import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ImageUpload from '../../components/admin/ImageUpload.jsx'
import PageHead from '../../components/admin/PageHead.jsx'
import Field from '../../components/Field.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useForm } from '../../hooks/useForm.js'
import { categoryApi, productApi } from '../../services/api.js'
import { SIZES } from '../../services/format.js'

const BLANK = {
  product_name: '', club_name: '', team_type: 'club', kit_type: 'Home', season: '24/25', description: '', price: '', sale_price: '',
  badge: '', is_featured: false, category_id: '', category_ids: [], main_image: '', hero_image: '', images: [],
  stock: { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
}

function toForm(p) {
  return {
    ...p, sale_price: p.sale_price ?? '', badge: p.badge ?? '',
    stock: Object.fromEntries(SIZES.map((s) => [s, p.sizes.find((x) => x.size === s)?.stock ?? null])),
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
    const { stock, ...form } = v
    const body = { ...form, sizes: SIZES.filter((s) => stock[s] !== null).map((size) => ({ size, stock: stock[size] })) }
    const result = id ? await productApi.update(body) : await productApi.create(body)
    toast.success(result.message)
    navigate('/admin/products')
  })
  const setStock = (size, value) => set('stock', { ...v.stock, [size]: value })
  const extra = v.category_ids.filter((c) => c !== Number(v.category_id))

  return (
    <form noValidate onSubmit={save}>
      <PageHead title={id ? 'Edit product' : 'Add product'} back={['Products', '/admin/products']} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="card grid gap-4 p-5 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="Product name" placeholder="Barcelona Home Jersey" {...field('product_name')} />
            <Field label="Club or national team" placeholder="Barcelona" {...field('club_name')} />
            <Field label="Team type" as="select" {...field('team_type')}><option value="club">Club</option><option value="national">National team</option></Field>
            <Field label="Jersey type" as="select" {...field('kit_type')}>{['Home', 'Away', 'Third', 'Training'].map((k) => <option key={k}>{k}</option>)}</Field>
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
            <p className="text-sm text-mute">Untick a size to stop offering it.</p>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
              {SIZES.map((s) => (
                <div key={s}>
                  <label className="mb-1.5 flex cursor-pointer items-center gap-2 font-medium"><input type="checkbox" className="h-4 w-4 accent-lime" checked={v.stock[s] !== null} onChange={(e) => setStock(s, e.target.checked ? 0 : null)} /> {s}</label>
                  <input className="input" type="number" min="0" step="1" aria-label={`Stock in size ${s}`} disabled={v.stock[s] === null} value={v.stock[s] ?? ''} onChange={(e) => setStock(s, e.target.value)} />
                </div>
              ))}
            </div>
            {errors.sizes && <p className="mt-2 text-[13px] text-danger">{errors.sizes}</p>}
          </section>
        </div>
        <div className="space-y-6">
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
