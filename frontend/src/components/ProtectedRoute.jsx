import { Navigate } from 'react-router-dom'
import { getToken, getUser } from '../auth'

function ProtectedRoute({ children, employeeOnly = false }) {
  const user = getUser()
  if (!getToken()) return <Navigate to="/login" replace />
  if (employeeOnly && user?.rol !== 'EMPLEADO') return <Navigate to="/menu" replace />
  return children
}

export default ProtectedRoute
