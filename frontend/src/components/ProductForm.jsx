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

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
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

      Object.entries(productFields).forEach(([name, value]) => {
        formData.append(name, value)
      })
      if (selectedImage) formData.append('imagen', selectedImage)

      const saved = await requestApi(isEditing ? `/productos/${product.id_producto}` : '/productos', {
        method: isEditing ? 'PUT' : 'POST',
        body: formData,
      })
      onSaved(saved)
      if (!isEditing) {
        setForm(emptyProduct)
        setSelectedImage(null)
        setPreviewUrl('')
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2>
      <p><label>Categoría <select name="id_categoria" value={form.id_categoria} onChange={updateField} required>
        <option value="">Seleccione una categoría</option>
        {categories.map((category) => <option key={category.id_categoria} value={category.id_categoria}>{category.nombre}</option>)}
      </select></label></p>
      <p><label>Tipo <select name="tipo_producto" value={form.tipo_producto} onChange={updateField}>
        <option value="VIDEOJUEGO">Videojuego</option>
        <option value="CONSOLA">Consola</option>
      </select></label></p>
      <p><label>Nombre <input name="nombre" value={form.nombre} onChange={updateField} required /></label></p>
      <p><label>Descripción <textarea name="descripcion" value={form.descripcion || ''} onChange={updateField} /></label></p>
      <p><label>Imagen <input type="file" accept="image/jpeg,image/png,image/webp" onChange={updateImage} /></label></p>
      {previewUrl
        ? <p><img src={previewUrl} alt={`Vista previa de ${form.nombre || 'producto'}`} width="120" height="90" /></p>
        : <p>Sin imagen</p>}
      <p><label>Plataforma <input name="plataforma" value={form.plataforma || ''} onChange={updateField} /></label></p>
      <p><label>Precio de venta <input type="number" min="0" step="0.01" name="precio_venta" value={form.precio_venta} onChange={updateField} required /></label></p>
      <p><label>Precio de alquiler <input type="number" min="0" step="0.01" name="precio_alquiler" value={form.precio_alquiler} onChange={updateField} required /></label></p>
      <p><label>Cantidad disponible <input type="number" min="0" step="1" name="cantidad_disponible" value={form.cantidad_disponible} onChange={updateField} required /></label></p>
      <p><label>Estado <select name="estado" value={form.estado} onChange={updateField}>
        <option value="DISPONIBLE">Disponible</option>
        <option value="ALQUILADO">Alquilado</option>
        <option value="RESERVADO">Reservado</option>
      </select></label></p>
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar'}</button>
      {product && <button type="button" onClick={onCancel}>Cancelar</button>}
      {error && <p>{error}</p>}
    </form>
  )
}

export default ProductForm
