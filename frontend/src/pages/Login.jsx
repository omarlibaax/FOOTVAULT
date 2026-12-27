import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useForm } from '../hooks/useForm.js'

export default function Login() {
  const { user, login } = useAuth()
  const { state } = useLocation()
  const { field, set, values, busy, submit } = useForm({ email: '', password: '', remember: false })
  if (user) return <Navigate to={state?.from || (user.role === 'admin' ? '/admin' : '/account')} replace />
  return (
    <AuthCard title="Sign in" text="See your orders and keep your cart on every device.">
      <form noValidate className="space-y-4" onSubmit={submit(login)}>
        <Field label="Email address" type="email" autoComplete="email" {...field('email')} />
        <Field label="Password" type="password" autoComplete="current-password" {...field('password')} />
        <label className="flex min-h-9 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-lime" checked={values.remember} onChange={(e) => set('remember', e.target.checked)} /> Remember me for 30 days</label>
        <button className="btn-lime w-full" disabled={busy}>Sign in</button>
      </form>
      <p className="mt-6 text-sm text-mute">New here? <Link className="link" to="/register" state={state}>Create an account</Link></p>
    </AuthCard>
  )
}
