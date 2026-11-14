import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CircleDollarSign,
  Gamepad2,
  RotateCcw,
  UserRound,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'
import { Button } from './ui/button'

const emptyRental = {
  id_cliente: '',
  id_producto: '',
  fecha_inicio: '',
  fecha_devolucion_prevista: '',
}

function formatDate(date) {
  if (!date) return 'Sin fecha'
  const [year, month, day] = String(date).slice(0, 10).split('-')
  return year && month && day ? `${day}/${month}/${year}` : date
}

function getActiveDelayDays(date) {
  if (!date) return 0
  const today = new Date()
  const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const [year, month, day] = String(date).slice(0, 10).split('-').map(Number)
  const expectedDate = new Date(year, month - 1, day)
  return Math.max(0, Math.floor((currentDate - expectedDate) / 86400000))
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0)
}

function RentalManager() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [rentals, setRentals] = useState([])
  const [form, setForm] = useState(emptyRental)
  const [returnDates, setReturnDates] = useState({})
  const [pendingFine, setPendingFine] = useState(null)
  const [fineReason, setFineReason] = useState('')
  const [fineError, setFineError] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadData() {
    try {
      const [clientData, productData, rentalData] = await Promise.all([
        requestApi('/clientes'),
        requestApi('/productos/disponibles'),
        requestApi('/alquileres'),
      ])
      setClients(clientData)
      setProducts(productData)
      setRentals(rentalData)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialData() {
      await loadData()
    }

    loadInitialData()
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function saveRental(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)
    try {
      const rental = await requestApi('/alquileres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_cliente: Number(form.id_cliente),
          id_producto: Number(form.id_producto),
        }),
      })
      setRentals((current) => [...current, rental])
      setForm(emptyRental)
      setProducts(await requestApi('/productos/disponibles'))
      setSuccess('Alquiler registrado correctamente.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function saveReturn(rental) {
    setError('')
    setSuccess('')
    setIsSubmitting(true)
    try {
      const returned = await requestApi(`/alquileres/${rental.id_alquiler}/devoluciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fecha_real: returnDates[rental.id_alquiler] }),
      })
      setRentals((current) => current.filter((item) => item.id_alquiler !== rental.id_alquiler))
      setReturnDates((current) => {
        const next = { ...current }
        delete next[rental.id_alquiler]
        return next
      })
      setProducts(await requestApi('/productos/disponibles'))
      if (returned.dias_retraso > 0) {
        const valorCalculado = Math.round(
          (Number(rental.precio_aplicado) * 0.1 * returned.dias_retraso + Number.EPSILON) * 100,
        ) / 100
        setPendingFine({
          ...returned,
          cliente: rental.cliente,
          producto: rental.producto,
          valor: valorCalculado,
        })
        setFineReason('')
        setFineError('')
      } else {
        setSuccess('Devolución registrada sin días de retraso.')
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function saveFine(event) {
    event.preventDefault()
    setFineError('')
    setIsSubmitting(true)
    try {
      await requestApi('/multas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_alquiler: pendingFine.id_alquiler,
          motivo: fineReason,
          estado: 'PENDIENTE',
        }),
      })
      setPendingFine(null)
      setSuccess('Devolución y multa registradas correctamente.')
    } catch (requestError) {
      setFineError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Volver al menú
          </button>
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.18em] text-accent">Operación diaria</p>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Alquileres y devoluciones</h1>
          <p className="mt-2 max-w-2xl text-muted">Registra nuevos alquileres y controla las devoluciones pendientes desde un mismo lugar.</p>
        </div>
        <div className="hidden rounded-2xl border border-white/10 bg-surface p-4 sm:block">
          <CalendarDays className="text-accent" size={24} aria-hidden="true" />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          <AlertTriangle className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      {pendingFine && (
        <section className="overflow-hidden rounded-2xl border border-amber-300/30 bg-surface shadow-xl shadow-black/10">
          <div className="border-b border-amber-300/20 bg-amber-300/10 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-300/15 p-2.5 text-amber-300">
                <AlertTriangle size={22} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">Acción pendiente</p>
                <h2 className="mt-1 text-xl font-semibold text-foreground">Registrar multa por devolución tardía</h2>
                <p className="mt-2 text-sm text-amber-100">
                  La devolución del alquiler #{pendingFine.id_alquiler} quedó cerrada con retraso.
                </p>
              </div>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-background/50 p-4">
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Cliente</p>
                <p className="mt-2 font-medium text-foreground">{pendingFine.cliente?.nombre || 'No disponible'}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-background/50 p-4">
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Retraso</p>
                <p className="mt-2 font-medium text-amber-200">{pendingFine.dias_retraso} {pendingFine.dias_retraso === 1 ? 'día' : 'días'}</p>
              </div>
              <div className="rounded-xl border border-accent/30 bg-accent/10 p-4">
                <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-accent-hover">
                  <CircleDollarSign size={14} aria-hidden="true" />
                  Valor calculado
                </p>
                <p className="mt-2 text-xl font-semibold text-foreground">{formatCurrency(pendingFine.valor)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted">
              Producto: <span className="text-foreground">{pendingFine.producto?.nombre || 'No disponible'}</span>
            </p>
            {fineError && <p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">{fineError}</p>}
            <form onSubmit={saveFine} className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-foreground">
                Motivo
                <input
                  value={fineReason}
                  onChange={(event) => setFineReason(event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
                  placeholder="Ej. Entrega fuera del plazo"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Registrando...' : 'Registrar multa'}</Button>
                <Button type="button" variant="outline" onClick={() => setPendingFine(null)} disabled={isSubmitting}>Omitir</Button>
              </div>
            </form>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-white/10 bg-surface p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-xl bg-accent/15 p-2.5 text-accent">
            <RotateCcw size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Registrar alquiler</h2>
            <p className="mt-1 text-sm text-muted">Selecciona el cliente, el producto y el periodo del alquiler.</p>
          </div>
        </div>
        <form onSubmit={saveRental} className="grid gap-5 md:grid-cols-2">
          <label className="text-sm font-medium text-foreground">
            <span className="flex items-center gap-2"><UserRound size={16} className="text-accent" aria-hidden="true" />Cliente</span>
            <select name="id_cliente" value={form.id_cliente} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none transition-colors focus:border-accent">
              <option value="">Seleccione un cliente</option>
              {clients.map((client) => <option key={client.id_cliente} value={client.id_cliente}>{client.nombre} - {client.documento}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-foreground">
            <span className="flex items-center gap-2"><Gamepad2 size={16} className="text-accent" aria-hidden="true" />Producto disponible</span>
            <select name="id_producto" value={form.id_producto} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none transition-colors focus:border-accent">
              <option value="">Seleccione un producto</option>
              {products.map((product) => <option key={product.id_producto} value={product.id_producto}>{product.nombre} ({product.cantidad_disponible} disponibles)</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-foreground">
            <span className="flex items-center gap-2"><CalendarDays size={16} className="text-accent" aria-hidden="true" />Fecha de inicio</span>
            <input type="date" name="fecha_inicio" value={form.fecha_inicio} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none transition-colors focus:border-accent" />
          </label>
          <label className="text-sm font-medium text-foreground">
            <span className="flex items-center gap-2"><Clock3 size={16} className="text-accent" aria-hidden="true" />Devolución prevista</span>
            <input type="date" name="fecha_devolucion_prevista" value={form.fecha_devolucion_prevista} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none transition-colors focus:border-accent" />
          </label>
          <div className="md:col-span-2 md:flex md:justify-end">
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Registrando...' : 'Registrar alquiler'}</Button>
          </div>
        </form>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.18em] text-accent">Seguimiento</p>
            <h2 className="text-2xl font-semibold text-foreground">Alquileres activos</h2>
          </div>
          {!loading && <span className="rounded-full bg-accent/15 px-3 py-1 text-sm font-medium text-accent">{rentals.length} activos</span>}
        </div>
        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-surface px-5 py-12 text-center text-muted">Cargando alquileres...</div>
        ) : rentals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-surface/50 px-5 py-12 text-center">
            <CalendarDays className="mx-auto text-muted" size={30} aria-hidden="true" />
            <p className="mt-3 font-medium text-foreground">No hay alquileres activos</p>
            <p className="mt-1 text-sm text-muted">Los nuevos alquileres aparecerán aquí.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {rentals.map((rental) => {
              const delayDays = getActiveDelayDays(rental.fecha_devolucion_prevista)
              return (
                <article key={rental.id_alquiler} className="rounded-2xl border border-white/10 bg-surface p-5 shadow-lg shadow-black/10">
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent">Alquiler #{rental.id_alquiler}</span>
                        {delayDays > 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/15 px-2.5 py-1 text-xs font-medium text-amber-200">
                            <AlertTriangle size={14} aria-hidden="true" />
                            {delayDays} {delayDays === 1 ? 'día' : 'días'} de retraso actual
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-200">
                            <Clock3 size={14} aria-hidden="true" />
                            En plazo
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 truncate text-lg font-semibold text-foreground">{rental.producto?.nombre}</h3>
                      <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                        <UserRound size={15} aria-hidden="true" />
                        {rental.cliente?.nombre}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                        <p><span className="text-muted">Inicio:</span> <span className="text-foreground">{formatDate(rental.fecha_inicio)}</span></p>
                        <p><span className="text-muted">Devolución prevista:</span> <span className="text-foreground">{formatDate(rental.fecha_devolucion_prevista)}</span></p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-background/60 p-4 xl:min-w-[310px]">
                      <label className="block text-sm font-medium text-foreground">
                        Fecha real de devolución
                        <input
                          type="date"
                          value={returnDates[rental.id_alquiler] || ''}
                          onChange={(event) => setReturnDates({ ...returnDates, [rental.id_alquiler]: event.target.value })}
                          required
                          className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-surface px-3 text-foreground outline-none transition-colors focus:border-accent"
                        />
                      </label>
                      <Button type="button" className="mt-3 w-full" onClick={() => saveReturn(rental)} disabled={isSubmitting || !returnDates[rental.id_alquiler]}>
                        {isSubmitting ? 'Procesando...' : 'Registrar devolución'}
                      </Button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

export default RentalManager
