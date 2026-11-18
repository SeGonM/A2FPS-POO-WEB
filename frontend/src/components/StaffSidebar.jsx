import { BarChart3, Boxes, CalendarDays, ClipboardList, HandCoins, History, Package, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const employeeNavigation = [
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/inventario', label: 'Inventario', icon: Boxes },
  { to: '/alquileres', label: 'Alquileres', icon: CalendarDays },
  { to: '/multas', label: 'Multas', icon: ClipboardList },
  { to: '/ventas', label: 'Ventas de mostrador', icon: HandCoins },
]

const administratorNavigation = [
  { to: '/proveedores', label: 'Proveedores', icon: Package },
  { to: '/estadisticas', label: 'Panel de administrador', icon: BarChart3 },
  { to: '/historial', label: 'Historial de operaciones', icon: History },
]

function StaffSidebar({ role }) {
  const navigationItems = role === 'EMPLEADO' ? employeeNavigation : administratorNavigation

  return (
    <aside className="fixed bottom-0 left-0 top-16 z-40 w-64 border-r border-foreground/10 bg-surface px-4 py-8">
      <nav aria-label={`Navegación de ${role === 'EMPLEADO' ? 'empleado' : 'administrador'}`}>
        <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          {role === 'EMPLEADO' ? 'Operación' : 'Administración'}
        </p>
        <ul className="space-y-2">
          {navigationItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isActive
                    ? 'bg-accent/15 font-medium text-accent-hover'
                    : 'text-muted hover:bg-background hover:text-foreground'
                }`}
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default StaffSidebar
