import { AlertTriangle, ArrowLeft, Boxes, CalendarDays, CheckCircle2, PackagePlus, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

const emptySupply = {
  id_proveedor: '',
  id_producto: '',
  cantidad_suministrada: '',
  fecha_suministro: getToday(),
}

function SupplyManager() {
  const navigate = useNavigate()
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptySupply)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadInitialOptions() {
      try {
        const [supplierData, productData] = await Promise.all([
          requestApi('/proveedores'),
          requestApi('/productos'),
        ])
        setSuppliers(supplierData)
        setProducts(productData)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadInitialOptions()
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function saveSupply(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (Number(form.cantidad_suministrada) <= 0) {
      setError('La cantidad suministrada debe ser mayor que cero.')
      return
    }

    setIsSubmitting(true)
    try {
      await requestApi('/suministros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_proveedor: Number(form.id_proveedor),
          id_producto: Number(form.id_producto),
          cantidad_suministrada: Number(form.cantidad_suministrada),
        }),
      })
      setMessage('Suministro registrado y stock actualizado.')
      setForm({ ...emptySupply, fecha_suministro: getToday() })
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
          onClick={() => navigate('/proveedores')}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver a proveedores
        </button>
        <div className="flex items-center gap-3 text-accent">
          <Truck size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Administración</span>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Registrar suministro</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Incorpora nuevas unidades al inventario indicando quién las suministra y cuándo llegaron.</p>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 shrink-0 text-red-300" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-950/30 p-4 text-sm text-emerald-100">
          <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-300" size={18} aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-surface px-6 py-12 text-center text-sm text-muted">
          Cargando opciones...
        </div>
      ) : (
        <form onSubmit={saveSupply} className="rounded-2xl border border-white/10 bg-surface p-6 shadow-xl sm:p-8">
          <div className="mb-8 flex items-start gap-4">
            <div className="rounded-xl bg-accent/15 p-3 text-accent">
              <PackagePlus size={24} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Nuevo movimiento</p>
              <h2 className="mt-2 text-xl font-semibold text-foreground">Datos del suministro</h2>
              <p className="mt-1 text-sm text-muted">La cantidad registrada se sumará al stock disponible del producto.</p>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm text-muted">
            <span className="flex items-center gap-2"><Truck size={16} className="text-accent" aria-hidden="true" />Proveedor</span>
            <select name="id_proveedor" value={form.id_proveedor} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
              <option value="">Selecciona un proveedor</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id_proveedor} value={supplier.id_proveedor}>{supplier.nombre}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-muted">
            <span className="flex items-center gap-2"><Boxes size={16} className="text-accent" aria-hidden="true" />Producto</span>
            <select name="id_producto" value={form.id_producto} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
              <option value="">Selecciona un producto</option>
              {products.map((product) => (
                <option key={product.id_producto} value={product.id_producto}>{product.nombre}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-muted">
            <span className="flex items-center gap-2"><PackagePlus size={16} className="text-accent" aria-hidden="true" />Cantidad suministrada</span>
            <input name="cantidad_suministrada" type="number" min="1" step="1" value={form.cantidad_suministrada} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
            <span className="mt-2 block text-xs text-muted">Debe ser un número entero mayor que cero.</span>
          </label>
          <label className="block text-sm text-muted">
            <span className="flex items-center gap-2"><CalendarDays size={16} className="text-accent" aria-hidden="true" />Fecha de suministro</span>
            <input name="fecha_suministro" type="date" value={form.fecha_suministro} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
          </label>
          </div>
          <button type="submit" disabled={isSubmitting} className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60">
            <PackagePlus size={18} aria-hidden="true" />
            {isSubmitting ? 'Registrando...' : 'Registrar suministro'}
          </button>
        </form>
      )}
    </main>
  )
}

export default SupplyManager
