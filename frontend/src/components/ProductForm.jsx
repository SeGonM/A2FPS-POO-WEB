import { ImagePlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { requestApi, buildImageUrl } from '../api'

const emptyProduct = {
  id_categoria: '',
  tipo_producto: 'VIDEOJUEGO',
  nombre: '',
  descripcion: '',
  plataforma: '',
  precio_venta: '',
  precio_alquiler: '',
  cantidad_disponible: 0,
  estado: 'DISPONIBLE',
}

function ProductForm({ product, categories, onSaved, onCancel }) {
  const [form, setForm] = useState(product || emptyProduct)
  const [selectedImage, setSelectedImage] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(product?.imagen_url ? buildImageUrl(product.imagen_url) : '')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const existingImageUrl = product?.imagen_url ? buildImageUrl(product.imagen_url) : ''

  useEffect(() => {
    if (!selectedImage || !previewUrl.startsWith('blob:')) return undefined
    return () => URL.revokeObjectURL(previewUrl)
  }, [selectedImage, previewUrl])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function updateImage(event) {
    const image = event.target.files[0] || null
    setSelectedImage(image)
    setPreviewUrl(image ? URL.createObjectURL(image) : existingImageUrl)
  }

  function validateForm() {
    if (form.tipo_producto === 'VIDEOJUEGO' && !form.plataforma.trim()) {
      return 'La plataforma es obligatoria para los videojuegos.'
    }

    const numericFields = [
      ['precio_venta', 'El precio de venta'],
      ['precio_alquiler', 'El precio de alquiler'],
      ['cantidad_disponible', 'La cantidad disponible'],
    ]
    for (const [field, label] of numericFields) {
      const value = Number(form[field])
      if (!Number.isFinite(value) || value < 0) {
        return `RN05: ${label} no puede ser negativo y debe ser un número válido.`
      }
    }
    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }
    setIsSubmitting(true)
    const isEditing = Boolean(product)

    try {
      const formData = new FormData()
      const formFields = Object.fromEntries(
        Object.entries(form).filter(([name]) => name !== 'imagen_url'),
      )
      const productFields = {
        ...formFields,
        id_categoria: Number(form.id_categoria),
        precio_venta: Number(form.precio_venta),
        precio_alquiler: Number(form.precio_alquiler),
        cantidad_disponible: Number(form.cantidad_disponible),
      }

      Object.entries(productFields).forEach(([name, value]) => formData.append(name, value))
      if (selectedImage) formData.append('imagen', selectedImage)

      const saved = await requestApi(isEditing ? `/productos/${product.id_producto}` : '/productos', {
        method: isEditing ? 'PUT' : 'POST',
        body: formData,
      })
      onSaved(saved)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-8 backdrop-blur-sm sm:items-center">
      <div role="dialog" aria-modal="true" aria-labelledby="product-form-title" className="w-full max-w-2xl rounded-2xl border border-white/10 bg-surface shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Inventario</p>
            <h2 id="product-form-title" className="mt-1 text-xl font-semibold text-foreground">{product ? 'Editar producto' : 'Nuevo producto'}</h2>
          </div>
          <button type="button" onClick={onCancel} aria-label="Cerrar formulario" className="rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">{error}</p>}
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-muted">
              Categoría
              <select name="id_categoria" value={form.id_categoria} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
                <option value="">Seleccione una categoría</option>
                {categories.map((category) => <option key={category.id_categoria} value={category.id_categoria}>{category.nombre}</option>)}
              </select>
            </label>
            <label className="text-sm text-muted">
              Tipo
              <select name="tipo_producto" value={form.tipo_producto} onChange={updateField} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
                <option value="VIDEOJUEGO">Videojuego</option>
                <option value="CONSOLA">Consola</option>
              </select>
            </label>
            <label className="text-sm text-muted sm:col-span-2">
              Nombre
              <input name="nombre" value={form.nombre} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none placeholder:text-muted/60 focus:border-accent" />
            </label>
            <label className="text-sm text-muted sm:col-span-2">
              Descripción
              <textarea name="descripcion" value={form.descripcion || ''} onChange={updateField} rows="3" className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-background px-3 py-3 text-foreground outline-none placeholder:text-muted/60 focus:border-accent" />
            </label>
            <label className="text-sm text-muted">
              Plataforma {form.tipo_producto === 'VIDEOJUEGO' && <span className="text-accent">*</span>}
              <input name="plataforma" value={form.plataforma || ''} onChange={updateField} required={form.tipo_producto === 'VIDEOJUEGO'} placeholder={form.tipo_producto === 'VIDEOJUEGO' ? 'Ej. PC, PS5' : 'Opcional'} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none placeholder:text-muted/60 focus:border-accent" />
            </label>
            <label className="text-sm text-muted">
              Imagen
              <span className="mt-2 flex h-11 items-center gap-2 rounded-lg border border-dashed border-white/15 bg-background px-3 text-sm text-muted">
                <ImagePlus size={17} aria-hidden="true" />
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={updateImage} className="min-w-0 text-xs file:mr-2 file:border-0 file:bg-transparent file:text-accent-hover" />
              </span>
            </label>
            <label className="text-sm text-muted">
              Precio de venta
              <input type="number" min="0" step="0.01" name="precio_venta" value={form.precio_venta} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
            </label>
            <label className="text-sm text-muted">
              Precio de alquiler
              <input type="number" min="0" step="0.01" name="precio_alquiler" value={form.precio_alquiler} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
            </label>
            <label className="text-sm text-muted">
              Cantidad disponible
              <input type="number" min="0" step="1" name="cantidad_disponible" value={form.cantidad_disponible} onChange={updateField} required className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent" />
            </label>
            <label className="text-sm text-muted">
              Estado
              <select name="estado" value={form.estado} onChange={updateField} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-foreground outline-none focus:border-accent">
                <option value="DISPONIBLE">Disponible</option>
                <option value="ALQUILADO">Alquilado</option>
                <option value="RESERVADO">Reservado</option>
              </select>
            </label>
          </div>
          {previewUrl && <img src={previewUrl} alt={`Vista previa de ${form.nombre || 'producto'}`} className="h-24 w-32 rounded-lg border border-white/10 object-cover" />}
          <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
            <button type="button" onClick={onCancel} className="h-11 rounded-lg border border-white/10 px-5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50">{isSubmitting ? 'Guardando...' : 'Guardar producto'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm
