import { AlertTriangle, ArrowLeft, ClipboardList } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

function HistoryManager() {
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadHistory() {
      try {
        setHistory(await requestApi('/historial'))
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  return (
    <main className="mx-auto max-w-7xl">
      <button
        type="button"
        onClick={() => navigate('/menu')}
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />
        Volver al menú
      </button>

      <div className="mb-8">
        <div className="flex items-center gap-3 text-accent">
          <ClipboardList size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Administración</span>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Historial de operaciones</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Consulta las operaciones de escritura realizadas por los empleados.</p>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">
          <AlertTriangle className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-foreground/10 bg-surface shadow-xl">
        {loading ? <p className="px-6 py-12 text-center text-sm text-muted">Cargando historial...</p> : history.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">Todavía no hay operaciones registradas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-foreground/10 bg-background/40 text-xs uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-6 py-4 font-medium">Usuario</th>
                  <th className="px-6 py-4 font-medium">Descripción</th>
                  <th className="px-6 py-4 font-medium">Fecha y hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/5">
                {history.map((item) => (
                  <tr key={item.id_historial} className="transition-colors hover:bg-background/40">
                    <td className="px-6 py-4 font-medium text-foreground">{item.nombre_usuario}</td>
                    <td className="px-6 py-4 text-muted">{item.descripcion}</td>
                    <td className="px-6 py-4 text-muted">{formatDate(item.fecha_hora)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default HistoryManager
