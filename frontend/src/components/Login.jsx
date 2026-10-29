import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl } from '../api'
import { saveSession } from '../auth'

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
        body: JSON.stringify({ nombre_usuario: username, password }),
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'No se pudo iniciar sesión.')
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
        <p><label>Usuario <input value={username} onChange={(event) => setUsername(event.target.value)} required /></label></p>
        <p><label>Contraseña <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label></p>
        <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Entrando...' : 'Entrar'}</button>
      </form>
      {error && <p>{error}</p>}
    </main>
  )
}

export default Login
