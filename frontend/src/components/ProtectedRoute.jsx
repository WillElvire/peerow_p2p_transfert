import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authReady } = useAuth()
  const location = useLocation()

  if (!authReady) {
    return (
      <div className="auth-page" style={{ minHeight: '50vh', placeContent: 'center' }}>
        <p style={{ textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
          Chargement de la session…
        </p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
