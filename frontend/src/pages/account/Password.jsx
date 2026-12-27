import Field from '../../components/Field.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useForm } from '../../hooks/useForm.js'
import { useTitle } from '../../hooks/useTitle.js'
import { authApi, setCsrfToken } from '../../services/api.js'

const EMPTY = { current_password: '', password: '', confirm_password: '' }

export default function Password() {
  useTitle('Change password')
  const toast = useToast()
  const { field, setValues, busy, submit } = useForm(EMPTY)
  return (
    <form noValidate className="max-w-md space-y-4" onSubmit={submit(async (v) => {
      setCsrfToken((await authApi.changePassword(v)).csrf_token)
      setValues(EMPTY)
      toast.success('Password changed. Other devices have been signed out.')
    })}>
      <Field label="Current password" type="password" autoComplete="current-password" {...field('current_password')} />
      <Field label="New password" type="password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number" {...field('password')} />
      <Field label="Confirm new password" type="password" autoComplete="new-password" {...field('confirm_password')} />
      <button className="btn-lime" disabled={busy}>Change password</button>
    </form>
  )
}
