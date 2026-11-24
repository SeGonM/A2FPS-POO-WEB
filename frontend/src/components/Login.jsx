import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gamepad2, KeyRound, LoaderCircle, UserRound } from 'lucide-react'
import { requestApi } from '../api'
import { saveSession } from '../auth'
import { Button } from './ui/button'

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
      const data = await requestApi('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre_usuario: username, password }),
      })
      saveSession(data)
      navigate('/menu', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-md rounded-2xl border border-foreground/10 bg-surface p-8 shadow-2xl shadow-foreground/10 sm:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-hover">
            <Gamepad2 size={30} strokeWidth={1.8} />
          </div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-accent-hover">A2FPS</p>
          <h1 className="text-3xl font-semibold tracking-tight">Inicio de sesión</h1>
          <p className="mt-3 text-sm text-muted">Accede al panel de personal de la tienda.</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground" htmlFor="username">Usuario</label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                className="h-11 w-full rounded-lg border border-foreground/10 bg-background pl-10 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20"
                id="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value)
                  if (error) setError('')
                }}
                autoComplete="username"
                placeholder="Escribe tu usuario"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground" htmlFor="password">Contraseña</label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                className="h-11 w-full rounded-lg border border-foreground/10 bg-background pl-10 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20"
                id="password"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (error) setError('')
                }}
                autoComplete="current-password"
                placeholder="Escribe tu contraseña"
                required
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200" role="alert" aria-live="polite">
              {error}
            </div>
          )}

          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting && <LoaderCircle className="mr-2 animate-spin" size={18} />}
            {isSubmitting ? 'Iniciando sesión...' : 'Entrar al panel'}
          </Button>
        </form>
      </section>
    </main>
  )
}

export default Login
