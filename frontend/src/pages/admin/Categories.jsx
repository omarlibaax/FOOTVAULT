import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import PageHead from '../../components/admin/PageHead.jsx'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import Drawer from '../../components/Drawer.jsx'
import Field from '../../components/Field.jsx'
import { LoadError, Loading } from '../../components/States.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useForm } from '../../hooks/useForm.js'
import { categoryApi } from '../../services/api.js'

function CategoryForm({ category, onDone }) {
  const toast = useToast()
  const { field, busy, submit } = useForm(category)
  return (
    <form noValidate className="space-y-4" onSubmit={submit(async (v) => {
      toast.success((v.id ? await categoryApi.update(v) : await categoryApi.create(v)).message)
      onDone()
    })}>
      <Field label="Name" autoFocus {...field('category_name')} />
      <Field label="Description" as="textarea" rows={3} {...field('description')} />
      <button className="btn-lime w-full" disabled={busy}>{category.id ? 'Save category' : 'Add category'}</button>
    </form>
  )
}

export default function Categories() {
  const { data, error, reload } = useFetch(() => categoryApi.list())
  const [editing, setEditing] = useState(null)
  const [ask, setAsk] = useState(null)
  const toast = useToast()
  if (error) return <LoadError error={error} retry={reload} />
  if (!data) return <Loading />
  const remove = (c) => setAsk({
    title: 'Delete this category?',
    text: `“${c.category_name}” will be removed. Its products stay in the shop. This cannot be undone.`,
    confirm: 'Delete category',
    action: async () => { toast.success((await categoryApi.remove(c.id)).message); reload() },
  })
  return (
    <>
      <PageHead title="Categories"><button className="btn-lime" onClick={() => setEditing({ category_name: '', description: '' })}><Plus size={18} aria-hidden /> Add category</button></PageHead>
      <ul className="card divide-y divide-line">
        {data.categories.map((c) => (
          <li key={c.id} className="flex items-center gap-4 p-4">
            <div className="min-w-0 flex-1"><p className="font-semibold">{c.category_name}</p><p className="text-sm text-mute">{c.description}</p></div>
            <p className="shrink-0 text-sm text-mute">{c.product_count} product{c.product_count === 1 ? '' : 's'}</p>
            <div className="flex shrink-0">
              <button className="icon-btn" onClick={() => setEditing(c)} aria-label={`Edit ${c.category_name}`}><Pencil size={17} /></button>
              <button className="icon-btn hover:!text-danger" onClick={() => remove(c)} aria-label={`Delete ${c.category_name}`}><Trash2 size={17} /></button>
            </div>
          </li>
        ))}
      </ul>
      <Drawer open={!!editing} onClose={() => setEditing(null)} side="center" title={editing?.id ? 'Edit category' : 'Add category'}>
        <CategoryForm category={editing} onDone={() => { setEditing(null); reload() }} />
      </Drawer>
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </>
  )
}
