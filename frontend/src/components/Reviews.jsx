import { useState } from 'react'
import { Star } from 'lucide-react'
import Field from './Field.jsx'
import Stars from './Stars.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useForm } from '../hooks/useForm.js'
import { reviewApi } from '../services/api.js'
import { date } from '../services/format.js'

function ReviewForm({ product, onSaved }) {
  const toast = useToast()
  const { values, set, field, errors, busy, submit } = useForm({ rating: 0, comment: '' })
  const save = submit(async (form) => {
    toast.success((await reviewApi.save({ ...form, product_id: product.id })).message)
    onSaved()
  })
  return (
    <form noValidate onSubmit={save} className="card max-w-xl space-y-4 p-5">
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Your rating</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-1 text-lime has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lime">
              <input type="radio" name="rating" value={n} className="sr-only" checked={values.rating === n} onChange={() => set('rating', n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} />
              <Star size={24} strokeWidth={1.5} fill={n <= values.rating ? 'currentColor' : 'none'} aria-hidden />
            </label>
          ))}
        </div>
        {errors.rating && <p className="mt-1 text-[13px] text-danger">{errors.rating}</p>}
      </fieldset>
      <Field label="Your review" as="textarea" rows={4} hint="Optional" {...field('comment')} />
      <button className="btn-lime" disabled={busy}>Send review</button>
    </form>
  )
}

export default function Reviews({ product, reviews, canReview, onChange }) {
  const { user } = useAuth()
  const [writing, setWriting] = useState(false)
  const toast = useToast()
  const mine = reviews.some((r) => r.mine)
  const remove = async (id) => {
    try {
      toast.success((await reviewApi.remove(id)).message)
      onChange()
    } catch (error) {
      toast.error(error.message)
    }
  }
  return (
    <section aria-labelledby="reviews" className="mt-16 border-t border-line pt-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="reviews" className="text-2xl font-semibold tracking-tight">Reviews</h2>
          {product.review_count > 0 && <Stars value={product.rating} count={product.review_count} className="mt-1" />}
        </div>
        {canReview && !writing && <button className="btn-line" onClick={() => setWriting(true)}>{mine ? 'Change your review' : 'Write a review'}</button>}
      </div>
      {writing && <ReviewForm product={product} onSaved={() => { setWriting(false); onChange() }} />}
      {!reviews.length && !writing && <p className="text-mute">No reviews yet. Customers can review a product after it has been delivered.</p>}
      <ul className="divide-y divide-line">
        {reviews.map((r) => (
          <li key={r.id} className="py-5">
            <Stars value={r.rating} />
            {r.comment && <p className="mt-2 max-w-[65ch] whitespace-pre-line break-words">{r.comment}</p>}
            <p className="mt-2 text-[13px] text-faint">
              {r.author}, {date(r.created_at)}
              {(r.mine || user?.role === 'admin') && <button className="ml-3 text-mute underline hover:text-danger" onClick={() => remove(r.id)}>Delete</button>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
