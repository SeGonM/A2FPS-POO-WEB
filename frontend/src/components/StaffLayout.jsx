import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { clearSession, getUser } from '../auth'
import StaffSidebar from './StaffSidebar'

function StaffLayout({ children }) {
  const navigate = useNavigate()
  const user = getUser()

  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-16 border-b border-foreground/10 bg-background/95 px-6 py-3 backdrop-blur-sm sm:px-10">
        <div className="flex h-full items-center justify-between">
          <span className="text-xl font-semibold tracking-[-0.04em] text-foreground">A2FPS</span>
          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{user?.nombre_usuario}</p>
              <p className="text-xs text-muted">{user?.rol === 'EMPLEADO' ? 'Empleado' : 'Administrador'}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <LogOut size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>
      <StaffSidebar role={user?.rol} />
      <div className="ml-64 min-h-screen pt-16">
        <div className="p-8">{children}</div>
      </div>
    </>
  )
}

export default StaffLayout
