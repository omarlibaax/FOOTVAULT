import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useForm } from '../hooks/useForm.js'

export default function Register() {
  const { user, register } = useAuth()
  const { state } = useLocation()
  const { field, busy, submit } = useForm({ full_name: '', email: '', phone: '', password: '', confirm_password: '' })
  if (user) return <Navigate to={state?.from || '/account'} replace />
  return (
    <AuthCard title="Create an account" text="Track your orders and check out faster.">
      <form noValidate className="space-y-4" onSubmit={submit(register)}>
        <Field label="Full name" autoComplete="name" {...field('full_name')} />
        <Field label="Email address" type="email" autoComplete="email" {...field('email')} />
        <Field label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
        <Field label="Password" type="password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number" {...field('password')} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...field('confirm_password')} />
        <button className="btn-lime w-full" disabled={busy}>Create account</button>
      </form>
      <p className="mt-6 text-sm text-mute">Already have an account? <Link className="link" to="/login" state={state}>Sign in</Link></p>
    </AuthCard>
  )
}
