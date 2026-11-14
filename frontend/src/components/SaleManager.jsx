import { ArrowLeft, Calculator, CircleDollarSign, ReceiptText, ShoppingCart, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

const emptySale = {
  id_cliente: '',
  id_producto: '',
  cantidad: 1,
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0)
}

function SaleManager() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptySale)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedProduct = products.find((product) => String(product.id_producto) === String(form.id_producto))
  const unitPrice = Number(selectedProduct?.precio_venta) || 0
  const quantity = Number(form.cantidad) || 0
  const total = unitPrice * quantity

  async function loadData() {
    try {
      const [clientData, productData] = await Promise.all([
        requestApi('/clientes'),
        requestApi('/productos/disponibles'),
      ])
      setClients(clientData)
      setProducts(productData)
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

  async function saveSale(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    setIsSubmitting(true)
    try {
      const sale = await requestApi('/ventas/mostrador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_cliente: Number(form.id_cliente),
          id_producto: Number(form.id_producto),
          cantidad: Number(form.cantidad),
        }),
      })
      setMessage(`Venta registrada. Total: ${formatCurrency(sale.total)}`)
      setForm(emptySale)
      setProducts(await requestApi('/productos/disponibles'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-5xl">
      <div className="mb-8 border-b border-white/10 pb-8">
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver al menú
        </button>
        <div className="flex items-center gap-3 text-accent">
          <ReceiptText size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Operación</span>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Venta de mostrador</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Registra una venta presencial y revisa el total antes de confirmarla.</p>
      </div>

      {error && <p role="alert" className="mb-6 rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">{error}</p>}
      {message && <p role="status" className="mb-6 rounded-xl border border-emerald-400/30 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-100">{message}</p>}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-surface px-6 py-12 text-center text-sm text-muted">Cargando clientes y productos...</div>
      ) : (
        <form onSubmit={saveSale} className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
          <section className="rounded-2xl border border-white/10 bg-surface p-6 shadow-xl sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Nueva venta</p>
              <h2 className="mt-2 text-xl font-semibold text-foreground">Datos de la operación</h2>
              <p className="mt-1 text-sm text-muted">Selecciona quién compra y qué producto sale del inventario.</p>
            </div>

            <div className="space-y-5">
              <label className="block text-sm text-muted">
                <span className="flex items-center gap-2"><UserRound size={16} className="text-accent" aria-hidden="true" />Cliente</span>
                <select name="id_cliente" value={form.id_cliente} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
                  <option value="">Seleccione un cliente</option>
                  {clients.map((client) => (
                    <option key={client.id_cliente} value={client.id_cliente}>
                      {client.nombre} - {client.documento}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-muted">
                <span className="flex items-center gap-2"><ShoppingCart size={16} className="text-accent" aria-hidden="true" />Producto</span>
                <select name="id_producto" value={form.id_producto} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
                  <option value="">Seleccione un producto</option>
                  {products.map((product) => (
                    <option key={product.id_producto} value={product.id_producto}>
                      {product.nombre} · {formatCurrency(product.precio_venta)} · {product.cantidad_disponible} disponibles
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-muted">
                <span className="flex items-center gap-2"><Calculator size={16} className="text-accent" aria-hidden="true" />Cantidad</span>
                <input type="number" name="cantidad" min="1" step="1" value={form.cantidad} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
              </label>
            </div>
          </section>

          <aside className="flex h-fit flex-col rounded-2xl border border-accent/30 bg-accent/10 p-6 shadow-xl sm:p-8">
            <div className="flex items-center gap-2 text-accent">
              <CircleDollarSign size={20} aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em]">Resumen</p>
            </div>
            <h2 className="mt-3 text-xl font-semibold text-foreground">Total de la venta</h2>
            <div className="mt-6 space-y-3 border-y border-white/10 py-5 text-sm">
              <div className="flex justify-between gap-4 text-muted">
                <span>Precio unitario</span>
                <span className="text-foreground">{formatCurrency(unitPrice)}</span>
              </div>
              <div className="flex justify-between gap-4 text-muted">
                <span>Cantidad</span>
                <span className="text-foreground">{quantity}</span>
              </div>
            </div>
            <div className="mt-5 flex items-end justify-between gap-4">
              <span className="text-sm font-medium text-muted">Total</span>
              <span className="text-2xl font-semibold tracking-[-0.03em] text-accent">{formatCurrency(total)}</span>
            </div>
            <button type="submit" disabled={isSubmitting} className="mt-8 h-11 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? 'Registrando venta...' : 'Confirmar venta'}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted">El total se calcula con el precio actual y la cantidad seleccionada.</p>
          </aside>
        </form>
      )}
    </main>
  )
}

export default SaleManager
