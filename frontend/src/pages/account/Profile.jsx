import Field from '../../components/Field.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useForm } from '../../hooks/useForm.js'
import { useTitle } from '../../hooks/useTitle.js'
import { authApi } from '../../services/api.js'

export default function Profile() {
  useTitle('Your profile')
  const { user, setUser } = useAuth()
  const toast = useToast()
  const { values, set, field, busy, submit } = useForm({ full_name: user.full_name, email: user.email, phone: user.phone, current_password: '' })
  return (
    <form noValidate className="max-w-md space-y-4" onSubmit={submit(async (v) => {
      setUser((await authApi.updateProfile(v)).user)
      set('current_password', '')
      toast.success('Profile saved.')
    })}>
      <Field label="Full name" autoComplete="name" {...field('full_name')} />
      <Field label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
      <Field label="Email address" type="email" autoComplete="email" {...field('email')} />
      {values.email.trim().toLowerCase() !== user.email && <Field label="Current password" type="password" autoComplete="current-password" hint="Needed to change your email" {...field('current_password')} />}
      <button className="btn-lime" disabled={busy}>Save profile</button>
    </form>
  )
}
