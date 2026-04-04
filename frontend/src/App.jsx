import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/useAuth.js'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import DashboardHome from './pages/dashboard/DashboardHome.jsx'
import Transfer from './pages/dashboard/Transfer.jsx'
import Transactions from './pages/dashboard/Transactions.jsx'
import Kyc from './pages/dashboard/Kyc.jsx'

function LoginRoute() {
  const { isAuthenticated, authReady } = useAuth()
  if (!authReady) {
    return (
      <div className="auth-page" style={{ minHeight: '40vh', placeContent: 'center' }}>
        <p style={{ textAlign: 'center', color: '#64748b' }}>Chargement…</p>
      </div>
    )
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Login />
}

function RegisterRoute() {
  const { isAuthenticated, authReady } = useAuth()
  if (!authReady) {
    return (
      <div className="auth-page" style={{ minHeight: '40vh', placeContent: 'center' }}>
        <p style={{ textAlign: 'center', color: '#64748b' }}>Chargement…</p>
      </div>
    )
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Register />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/register" element={<RegisterRoute />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="transfer" element={<Transfer />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="kyc" element={<Kyc />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
