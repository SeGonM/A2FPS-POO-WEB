import { ArrowRight, BarChart3, Boxes, CalendarDays, ClipboardList, HandCoins, Package, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getUser } from '../auth'

function Menu() {
  const navigate = useNavigate()
  const user = getUser()
  const isEmployee = user?.rol === 'EMPLEADO'

  return (
    <main className="max-w-5xl">
      <div className="mb-10">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent-hover">A2FPS</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {isEmployee ? 'Menú del empleado' : 'Panel de administrador'}
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          {isEmployee
            ? 'Gestiona la operación diaria de la tienda desde las secciones del menú.'
            : 'Consulta la información clave y gestiona los proveedores desde las secciones del menú.'}
        </p>
      </div>
      <section className="grid gap-4 md:grid-cols-2" aria-label="Accesos principales">
        {isEmployee ? (
          <>
            <MenuCard icon={Users} label="Clientes" description="Consulta y gestiona los clientes." onClick={() => navigate('/clientes')} />
            <MenuCard icon={Boxes} label="Inventario" description="Administra productos y categorías." onClick={() => navigate('/inventario')} />
            <MenuCard icon={CalendarDays} label="Alquileres" description="Gestiona los alquileres y las devoluciones." onClick={() => navigate('/alquileres')} />
            <MenuCard icon={ClipboardList} label="Multas" description="Consulta y administra las multas." onClick={() => navigate('/multas')} />
            <MenuCard icon={HandCoins} label="Ventas de mostrador" description="Registra ventas realizadas en la tienda." onClick={() => navigate('/ventas')} />
          </>
        ) : (
          <>
            <MenuCard icon={Package} label="Proveedores" description="Gestiona proveedores y suministros." onClick={() => navigate('/proveedores')} />
            <MenuCard icon={BarChart3} label="Panel de administrador" description="Consulta las estadísticas del negocio." onClick={() => navigate('/estadisticas')} />
            <MenuCard icon={ClipboardList} label="Historial de operaciones" description="Consulta las escrituras realizadas por empleados." onClick={() => navigate('/historial')} />
          </>
        )}
      </section>
    </main>
  )
}

function MenuCard({ icon: Icon, label, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center justify-between rounded-xl border border-foreground/10 bg-surface p-5 text-left transition-colors hover:border-accent/40 hover:bg-surface/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="flex items-center gap-4">
        <span className="rounded-lg bg-accent/15 p-3 text-accent-hover">
          <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span>
          <span className="block font-medium text-foreground">{label}</span>
          <span className="mt-1 block text-sm text-muted">{description}</span>
        </span>
      </span>
      <ArrowRight size={19} className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent-hover" aria-hidden="true" />
    </button>
  )
}

export default Menu
