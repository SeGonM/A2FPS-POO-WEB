import { AlertTriangle, Edit3, Plus, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { requestApi } from '../api'

const emptyClient = {
  nombre: '',
  documento: '',
  telefono: '',
  correo: '',
}

function getValidationMessage(message) {
  if (message.includes('Ya existe un cliente con ese documento')) {
    return `RN01: ${message}`
  }
  if (message.includes('son obligatorios')) {
    return `RN02: ${message}`
  }
  return message
}

function ClientManager() {
  const [clients, setClients] = useState([])
  const [form, setForm] = useState(emptyClient)
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadClients() {
    try {
      setClients(await requestApi('/clientes'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  function openNewClientForm() {
    setError('')
    setEditingId(null)
    setForm(emptyClient)
    setIsFormOpen(true)
  }

  function startEditing(client) {
    setError('')
    setEditingId(client.id_cliente)
    setForm({
      nombre: client.nombre,
      documento: client.documento,
      telefono: client.telefono,
      correo: client.correo,
    })
    setIsFormOpen(true)
  }

  function closeForm() {
    setEditingId(null)
    setForm(emptyClient)
    setIsFormOpen(false)
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function saveClient(event) {
    event.preventDefault()
    setError('')

    if (Object.values(form).some((value) => !value.trim())) {
      setError('RN02: Nombre, documento, teléfono y correo son obligatorios.')
      return
    }

    setIsSubmitting(true)
    const path = editingId ? `/clientes/${editingId}` : '/clientes'
    const method = editingId ? 'PUT' : 'POST'

    try {
      const savedClient = await requestApi(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setClients((current) => editingId
        ? current.map((client) => client.id_cliente === editingId ? savedClient : client)
        : [...current, savedClient].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      closeForm()
    } catch (requestError) {
      setError(getValidationMessage(requestError.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function deleteClient(client) {
    if (!window.confirm(`¿Eliminar al cliente "${client.nombre}"? Esta acción no se puede deshacer.`)) return
    setError('')
    try {
      await requestApi(`/clientes/${client.id_cliente}`, { method: 'DELETE' })
      setClients((current) => current.filter((item) => item.id_cliente !== client.id_cliente))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3 text-accent">
            <Users size={22} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Operación</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Clientes</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Registra y administra los datos de las personas que compran o alquilan en la tienda.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewClientForm}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus size={18} strokeWidth={1.8} aria-hidden="true" />
          Nuevo cliente
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 shrink-0 text-red-300" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Clientes registrados</h2>
            <p className="mt-1 text-sm text-muted">{clients.length} cliente{clients.length === 1 ? '' : 's'} en el registro</p>
          </div>
        </div>
        {loading ? (
          <p className="px-6 py-12 text-center text-sm text-muted">Cargando clientes...</p>
        ) : clients.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">Todavía no hay clientes registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-6 py-4 font-medium">Nombre</th>
                  <th className="px-6 py-4 font-medium">Documento</th>
                  <th className="px-6 py-4 font-medium">Teléfono</th>
                  <th className="px-6 py-4 font-medium">Correo</th>
                  <th className="px-6 py-4 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clients.map((client) => (
                  <tr key={client.id_cliente} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-6 py-4 font-medium text-foreground">{client.nombre}</td>
                    <td className="px-6 py-4 text-muted">{client.documento}</td>
                    <td className="px-6 py-4 text-muted">{client.telefono}</td>
                    <td className="px-6 py-4 text-muted">{client.correo}</td>
                    <td className="px-6 py-4 text-right">
                      <button type="button" onClick={() => startEditing(client)} className="mr-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-hover transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                        <Edit3 size={15} aria-hidden="true" />
                        Editar
                      </button>
                      <button type="button" onClick={() => deleteClient(client)} className="text-sm font-medium text-red-300 transition-colors hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300">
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

      {isFormOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="client-form-title" className="w-full max-w-lg rounded-2xl border border-white/10 bg-surface shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Clientes</p>
                <h2 id="client-form-title" className="mt-1 text-xl font-semibold text-foreground">{editingId ? 'Editar cliente' : 'Nuevo cliente'}</h2>
                <p className="mt-1 text-sm text-muted">Todos los campos son obligatorios.</p>
              </div>
              <button type="button" onClick={closeForm} aria-label="Cerrar formulario" className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={saveClient} className="space-y-5 p-6">
              {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">{error}</p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm text-muted">
                  Nombre
                  <input name="nombre" value={form.nombre} onChange={updateField} aria-required="true" className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
                </label>
                <label className="block text-sm text-muted">
                  Documento
                  <input name="documento" value={form.documento} onChange={updateField} aria-required="true" className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
                </label>
                <label className="block text-sm text-muted">
                  Teléfono
                  <input name="telefono" value={form.telefono} onChange={updateField} aria-required="true" className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
                </label>
                <label className="block text-sm text-muted">
                  Correo
                  <input type="email" name="correo" value={form.correo} onChange={updateField} aria-required="true" className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
                </label>
              </div>
              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button type="button" onClick={closeForm} className="h-11 rounded-lg border border-white/10 px-5 text-sm font-medium text-muted hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                  Cancelar
                </button>
                <button type="submit" disabled={isSubmitting} className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50">
                  {isSubmitting ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Registrar cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

export default ClientManager
