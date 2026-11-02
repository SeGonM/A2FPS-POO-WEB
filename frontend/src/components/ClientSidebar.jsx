import { Gamepad2, Home, ShoppingCart, TvMinimal } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigationItems = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/juegos', label: 'Juegos', icon: Gamepad2 },
  { to: '/consolas', label: 'Consolas', icon: TvMinimal },
  { to: '/carrito', label: 'Carrito', icon: ShoppingCart },
]

function ClientSidebar() {
  return (
    <aside className="fixed bottom-0 left-0 top-16 z-40 w-56 border-r border-foreground/10 bg-surface px-4 py-8">
      <nav aria-label="Navegación del cliente">
        <ul className="space-y-2">
          {navigationItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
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

export default ClientSidebar
