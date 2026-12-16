import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/** Redirects to /login when there is no session. */
export default function ProtectedRoute() {
  const { session, loading } = useAuth()
  if (loading) return <p className="p-6 text-center font-heading text-2xl">Loading...</p>
  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}
