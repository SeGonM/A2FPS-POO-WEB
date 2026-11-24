import { Edit3, Plus, Tags, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { requestApi } from '../api'

const emptyCategory = { nombre: '', descripcion: '' }

function CategoryManager({ categories, onChanged }) {
  const [form, setForm] = useState(emptyCategory)
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function openNewCategoryForm() {
    setError('')
    setEditingId(null)
    setForm(emptyCategory)
    setIsFormOpen(true)
  }

  function startEditing(category) {
    setError('')
    setEditingId(category.id_categoria)
    setForm({ nombre: category.nombre, descripcion: category.descripcion || '' })
    setIsFormOpen(true)
  }

  function closeForm() {
    setEditingId(null)
    setForm(emptyCategory)
    setIsFormOpen(false)
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function saveCategory(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const path = editingId ? `/categorias/${editingId}` : '/categorias'
    const method = editingId ? 'PUT' : 'POST'

    try {
      const savedCategory = await requestApi(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      onChanged((current) => editingId
        ? current.map((category) => category.id_categoria === editingId ? savedCategory : category)
        : [...current, savedCategory].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      closeForm()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.nombre}"? Esta acción no se puede deshacer.`)) return
    setError('')
    try {
      await requestApi(`/categorias/${category.id_categoria}`, { method: 'DELETE' })
      onChanged((current) => current.filter((item) => item.id_categoria !== category.id_categoria))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-surface shadow-xl">
      <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-accent">
            <Tags size={18} strokeWidth={1.8} aria-hidden="true" />
            <h2 className="text-lg font-semibold text-foreground">Categorías</h2>
          </div>
          <p className="mt-1 text-sm text-muted">Organiza los productos desde esta misma pantalla.</p>
        </div>
        <button type="button" onClick={openNewCategoryForm} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-accent/40 px-4 text-sm font-medium text-accent-hover transition-colors hover:bg-accent/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          <Plus size={17} aria-hidden="true" />
          Nueva categoría
        </button>
      </div>
      {error && <p role="alert" className="mx-6 mt-5 rounded-lg border border-red-400/30 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {categories.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-muted">Todavía no hay categorías registradas.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-[0.12em] text-muted">
              <tr><th className="px-6 py-4 font-medium">Nombre</th><th className="px-6 py-4 font-medium">Descripción</th><th className="px-6 py-4 text-right font-medium">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {categories.map((category) => (
                <tr key={category.id_categoria} className="transition-colors hover:bg-accent/5">
                  <td className="px-6 py-4 font-medium text-foreground">{category.nombre}</td>
                  <td className="px-6 py-4 text-muted">{category.descripcion || 'Sin descripción'}</td>
                  <td className="px-6 py-4 text-right">
                    <button type="button" onClick={() => startEditing(category)} className="mr-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"><Edit3 size={15} aria-hidden="true" />Editar</button>
                    <button type="button" onClick={() => deleteCategory(category)} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-300 hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300"><Trash2 size={15} aria-hidden="true" />Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/20 px-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="category-form-title" className="w-full max-w-lg rounded-2xl border border-white/10 bg-surface shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Inventario</p><h3 id="category-form-title" className="mt-1 text-xl font-semibold text-foreground">{editingId ? 'Editar categoría' : 'Nueva categoría'}</h3></div>
              <button type="button" onClick={closeForm} aria-label="Cerrar formulario" className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"><X size={20} aria-hidden="true" /></button>
            </div>
            <form onSubmit={saveCategory} className="space-y-5 p-6">
              {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <label className="block text-sm text-muted">Nombre<input name="nombre" value={form.nombre} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-foreground/10 bg-background px-3 text-foreground outline-none focus:border-accent" /></label>
              <label className="block text-sm text-muted">Descripción<textarea name="descripcion" value={form.descripcion} onChange={updateField} rows="3" className="mt-2 w-full resize-none rounded-lg border border-foreground/10 bg-background px-3 py-3 text-foreground outline-none focus:border-accent" /></label>
              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button type="button" onClick={closeForm} className="h-11 rounded-lg border border-white/10 px-5 text-sm font-medium text-muted hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50">{isSubmitting ? 'Guardando...' : 'Guardar categoría'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default CategoryManager
