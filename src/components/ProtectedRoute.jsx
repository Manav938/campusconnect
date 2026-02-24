import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export function ProtectedRoute({ children, requireRole }) {
  const { user, role, onboarded, loading } = useAuthStore()
  const location = useLocation()
  const pathname = location.pathname

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[#6B7280]">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (!onboarded && pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }

  if (requireRole) {
    const allowed = Array.isArray(requireRole) ? requireRole : [requireRole]
    if (!allowed.includes(role)) {
      return <Navigate to="/home" replace />
    }
  }

  return children
}
