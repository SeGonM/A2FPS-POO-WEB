import { Navigate } from 'react-router-dom'
import { getToken, getUser } from '../auth'

function ProtectedRoute({ children, employeeOnly = false, adminOnly = false }) {
  const user = getUser()
  if (!getToken() || !user?.rol) return <Navigate to="/login" replace />
  if (employeeOnly && user?.rol !== 'EMPLEADO') return <Navigate to="/menu" replace />
  if (adminOnly && user?.rol !== 'ADMINISTRADOR') return <Navigate to="/menu" replace />
  return children
}

export default ProtectedRoute
