import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/authContext'
import { Spinner } from '../ui'

export function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 vice-ambient-bg text-vice-text">
        <Spinner size="lg" label="Checking authentication session" />
        <p className="font-mono text-xs text-vice-muted">Verifying VICEVAULT AI session...</p>
      </div>
    )
  }

  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
