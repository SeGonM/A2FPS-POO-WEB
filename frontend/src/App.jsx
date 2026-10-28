import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import {
  clearSession,
  getToken,
  getUser,
  saveSession,
} from './auth'

const apiUrl = import.meta.env.VITE_API_URL

function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_usuario: username,
          password,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo iniciar sesión.')
      }

      saveSession(data)
      navigate('/menu', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Inicio de sesión</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label>
            Usuario
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </label>
        </p>
        <p>
          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
        </p>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      {error && <p>{error}</p>}
    </main>
  )
}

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
      {user?.rol === 'EMPLEADO' && (
        <section>
          <h2>Opciones de empleado</h2>
          <ul>
            <li>Clientes</li>
            <li>Catálogo e inventario</li>
            <li>Alquileres y devoluciones</li>
            <li>Ventas de mostrador</li>
          </ul>
        </section>
      )}
      {user?.rol === 'ADMINISTRADOR' && (
        <section>
          <h2>Opciones de administrador</h2>
          <ul>
            <li>Proveedores</li>
            <li>Estadísticas</li>
            <li>Gráficos de proveedores</li>
          </ul>
        </section>
      )}
      <button type="button" onClick={handleLogout}>Cerrar sesión</button>
    </main>
  )
}

function ProtectedRoute() {
  return getToken() ? <Menu /> : <Navigate to="/login" replace />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/menu" element={<ProtectedRoute />} />
        <Route path="*" element={<Navigate to={getToken() ? '/menu' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
