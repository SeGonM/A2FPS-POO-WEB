import { useEffect, useState } from 'react'
import { requestApi } from '../api'

const emptyProduct = {
  id_categoria: '',
  tipo_producto: 'VIDEOJUEGO',
  nombre: '',
  descripcion: '',
  imagen_url: '',
  plataforma: '',
  precio_venta: '',
  precio_alquiler: '',
  cantidad_disponible: 0,
  estado: 'DISPONIBLE',
}

function ProductForm({ product, categories, onSaved, onCancel }) {
  const [form, setForm] = useState(product || emptyProduct)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setForm(product || emptyProduct)
    setError('')
  }, [product])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const isEditing = Boolean(product)

    try {
      const saved = await requestApi(isEditing ? `/productos/${product.id_producto}` : '/productos', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_categoria: Number(form.id_categoria),
          precio_venta: Number(form.precio_venta),
          precio_alquiler: Number(form.precio_alquiler),
          cantidad_disponible: Number(form.cantidad_disponible),
        }),
      })
      onSaved(saved)
      if (!isEditing) setForm(emptyProduct)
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
      <p><label>Imagen (URL) <input name="imagen_url" value={form.imagen_url || ''} onChange={updateField} /></label></p>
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
