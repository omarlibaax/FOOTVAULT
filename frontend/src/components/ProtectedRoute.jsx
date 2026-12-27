import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Loading } from './States.jsx'

/** Decides what to show. The API checks the same rights again on every request. */
export default function ProtectedRoute({ admin, children }) {
  const { user, ready } = useAuth()
  const { pathname, search } = useLocation()
  if (!ready) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
