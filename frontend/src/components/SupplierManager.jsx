import { AlertTriangle, ArrowLeft, Building2, Pencil, Plus, Trash2, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

const emptySupplier = {
  nombre: '',
  telefono: '',
  correo: '',
}

function SupplierManager() {
  const navigate = useNavigate()
  const [suppliers, setSuppliers] = useState([])
  const [form, setForm] = useState(emptySupplier)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadSuppliers() {
    try {
      setSuppliers(await requestApi('/proveedores'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialSuppliers() {
      await loadSuppliers()
    }

    loadInitialSuppliers()
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function startEditing(supplier) {
    setEditingId(supplier.id_proveedor)
    setForm({
      nombre: supplier.nombre,
      telefono: supplier.telefono || '',
      correo: supplier.correo || '',
    })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptySupplier)
  }

  async function saveSupplier(event) {
    event.preventDefault()
    setError('')
    const path = editingId ? `/proveedores/${editingId}` : '/proveedores'
    const method = editingId ? 'PUT' : 'POST'

    setIsSubmitting(true)
    try {
      const savedSupplier = await requestApi(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setSuppliers((current) => editingId
        ? current.map((supplier) => supplier.id_proveedor === editingId ? savedSupplier : supplier)
        : [...current, savedSupplier].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      resetForm()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function deleteSupplier(supplier) {
    if (!window.confirm(`¿Eliminar al proveedor "${supplier.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/proveedores/${supplier.id_proveedor}`, { method: 'DELETE' })
      setSuppliers((current) => current.filter((item) => item.id_proveedor !== supplier.id_proveedor))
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
            <Building2 size={22} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Administración</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Proveedores</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">Administra tus aliados comerciales y registra los productos que entregan.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/suministros')}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-5 text-sm font-medium text-accent-hover transition-colors hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Truck size={18} strokeWidth={1.8} aria-hidden="true" />
          Registrar suministro
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 shrink-0 text-red-300" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <section className="mb-8 rounded-2xl border border-white/10 bg-surface p-6 shadow-xl sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{editingId ? 'Editar registro' : 'Nuevo registro'}</p>
          <h2 className="mt-2 text-xl font-semibold text-foreground">{editingId ? 'Actualizar proveedor' : 'Dar de alta un proveedor'}</h2>
          <p className="mt-1 text-sm text-muted">Completa los datos de contacto para mantener tu red de suministros organizada.</p>
        </div>
        <form onSubmit={saveSupplier} className="grid gap-5 md:grid-cols-3">
          <label className="block text-sm text-muted">
            <span>Nombre</span>
            <input name="nombre" value={form.nombre} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
          </label>
          <label className="block text-sm text-muted">
            <span>Teléfono</span>
            <input name="telefono" value={form.telefono} onChange={updateField} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
          </label>
          <label className="block text-sm text-muted">
            <span>Correo</span>
            <input name="correo" type="email" value={form.correo} onChange={updateField} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
          </label>
          <div className="flex flex-wrap gap-3 md:col-span-3">
            <button type="submit" disabled={isSubmitting} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60">
              <Plus size={18} aria-hidden="true" />
              {isSubmitting ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Registrar proveedor'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="h-11 rounded-lg border border-white/10 px-5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-xl">
        <div className="border-b border-white/10 px-6 py-5">
          <h2 className="text-lg font-semibold text-foreground">Proveedores registrados</h2>
          <p className="mt-1 text-sm text-muted">{suppliers.length} proveedor{suppliers.length === 1 ? '' : 'es'} disponible{suppliers.length === 1 ? '' : 's'}</p>
        </div>
        {loading ? <p className="px-6 py-12 text-center text-sm text-muted">Cargando proveedores...</p> : suppliers.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">Todavía no hay proveedores registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-6 py-4 font-medium">Proveedor</th>
                  <th className="px-6 py-4 font-medium">Teléfono</th>
                  <th className="px-6 py-4 font-medium">Correo</th>
                  <th className="px-6 py-4 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {suppliers.map((supplier) => (
                  <tr key={supplier.id_proveedor} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-6 py-4 font-medium text-foreground">{supplier.nombre}</td>
                    <td className="px-6 py-4 text-muted">{supplier.telefono || '—'}</td>
                    <td className="px-6 py-4 text-muted">{supplier.correo || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <button type="button" onClick={() => startEditing(supplier)} className="mr-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-hover transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                        <Pencil size={15} aria-hidden="true" />
                        Editar
                      </button>
                      <button type="button" onClick={() => deleteSupplier(supplier)} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-300 transition-colors hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300">
                        <Trash2 size={15} aria-hidden="true" />
                        Eliminar
                      </button>
                    </td>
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

export default SupplierManager
