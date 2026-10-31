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
    }
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Registrar suministros</h1>
      {error && <p>{error}</p>}
      {message && <p>{message}</p>}
      {loading ? <p>Cargando opciones...</p> : (
        <form onSubmit={saveSupply}>
          <label>Proveedor:
            <select name="id_proveedor" value={form.id_proveedor} onChange={updateField} required>
              <option value="">Selecciona un proveedor</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id_proveedor} value={supplier.id_proveedor}>{supplier.nombre}</option>
              ))}
            </select>
          </label>
          <label>Producto:
            <select name="id_producto" value={form.id_producto} onChange={updateField} required>
              <option value="">Selecciona un producto</option>
              {products.map((product) => (
                <option key={product.id_producto} value={product.id_producto}>{product.nombre}</option>
              ))}
            </select>
          </label>
          <label>Cantidad:
            <input name="cantidad_suministrada" type="number" min="1" step="1" value={form.cantidad_suministrada} onChange={updateField} required />
          </label>
          <label>Fecha de suministro:
            <input name="fecha_suministro" type="date" value={form.fecha_suministro} onChange={updateField} required />
          </label>
          <button type="submit">Registrar suministro</button>
        </form>
      )}
    </main>
  )
}

export default SupplyManager
