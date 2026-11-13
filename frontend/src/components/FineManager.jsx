import { AlertTriangle, ArrowLeft, CheckCircle2, CircleDollarSign, FileWarning, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'
import { Button } from './ui/button'

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0)
}

function FineManager() {
  const navigate = useNavigate()
  const [fines, setFines] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadFines() {
      try {
        setFines(await requestApi('/multas'))
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }
    loadFines()
  }, [])

  async function markAsPaid(fine) {
    setError('')
    try {
      const updatedFine = await requestApi(`/multas/${fine.id_multa}/pagar`, {
        method: 'PATCH',
      })
      setFines((current) => current.map((item) => (
        item.id_multa === updatedFine.id_multa
          ? { ...item, ...updatedFine }
          : item
      )))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Volver al menú
          </button>
          <div className="flex items-center gap-3 text-accent">
            <FileWarning size={22} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Operación</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Multas</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">Consulta los cargos por devolución tardía y actualiza su estado de pago.</p>
        </div>
        {!loading && <span className="rounded-full bg-accent/15 px-3 py-1 text-sm font-medium text-accent">{fines.length} registradas</span>}
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 shrink-0 text-red-300" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-surface px-6 py-12 text-center text-sm text-muted">Cargando multas...</div>
      ) : fines.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-surface/50 px-6 py-12 text-center">
          <FileWarning className="mx-auto text-muted" size={30} aria-hidden="true" />
          <p className="mt-3 font-medium text-foreground">No hay multas registradas</p>
          <p className="mt-1 text-sm text-muted">Las multas por devolución tardía aparecerán aquí.</p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-xl">
          <div className="border-b border-white/10 px-6 py-5">
            <h2 className="text-lg font-semibold text-foreground">Registro de multas</h2>
            <p className="mt-1 text-sm text-muted">Cliente, motivo, valor y estado de cada devolución tardía.</p>
          </div>
          <div className="divide-y divide-white/5">
            {fines.map((fine) => (
              <article key={fine.id_multa} className="grid gap-5 px-6 py-5 transition-colors hover:bg-white/[0.025] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_auto_auto] lg:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <UserRound size={16} className="shrink-0 text-accent" aria-hidden="true" />
                    <span className="truncate">{fine.cliente?.nombre || 'Cliente no disponible'}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">Alquiler #{fine.id_alquiler} · {fine.producto?.nombre || 'Producto no disponible'}</p>
                </div>
                <div>
                  <p className="text-sm text-foreground">{fine.motivo || 'Sin motivo especificado'}</p>
                  <p className="mt-1 text-xs text-muted">{fine.dias_retraso} {fine.dias_retraso === 1 ? 'día' : 'días'} de retraso</p>
                </div>
                <div className="flex items-center gap-2">
                  <CircleDollarSign size={18} className="text-accent" aria-hidden="true" />
                  <span className="text-lg font-semibold text-foreground">{formatCurrency(fine.valor)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                  {fine.estado === 'PENDIENTE' ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/15 px-3 py-1 text-xs font-medium text-amber-200">
                        <AlertTriangle size={14} aria-hidden="true" />
                        Pendiente
                      </span>
                      <Button type="button" size="sm" variant="outline" onClick={() => markAsPaid(fine)}>Marcar como pagada</Button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      Pagada
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export default FineManager
