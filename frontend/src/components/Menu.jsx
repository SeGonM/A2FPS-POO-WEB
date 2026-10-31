import { useNavigate } from 'react-router-dom'
import { clearSession, getUser } from '../auth'

function Menu() {
  const navigate = useNavigate()
  const user = getUser()

  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <main>
      <h1>Menú principal</h1>
      <p>Usuario: {user?.nombre_usuario}</p>
      <p>Rol: {user?.rol}</p>
      {user?.rol === 'EMPLEADO' && <section>
        <h2>Opciones de empleado</h2>
        <ul><li><button type="button" onClick={() => navigate('/inventario')}>Catálogo e inventario</button></li><li><button type="button" onClick={() => navigate('/clientes')}>Clientes</button></li><li><button type="button" onClick={() => navigate('/alquileres')}>Alquileres y devoluciones</button></li><li><button type="button" onClick={() => navigate('/multas')}>Multas</button></li><li><button type="button" onClick={() => navigate('/ventas')}>Ventas de mostrador</button></li></ul>
      </section>}
      {user?.rol === 'ADMINISTRADOR' && <section><h2>Opciones de administrador</h2><ul><li><button type="button" onClick={() => navigate('/proveedores')}>Proveedores</button></li><li><button type="button" onClick={() => navigate('/suministros')}>Registrar suministros</button></li><li><button type="button" onClick={() => navigate('/estadisticas')}>Estadísticas</button></li><li><button type="button" onClick={() => navigate('/graficos-proveedores')}>Gráficos de proveedores</button></li></ul></section>}
      <button type="button" onClick={handleLogout}>Cerrar sesión</button>
    </main>
  )
}

export default Menu
