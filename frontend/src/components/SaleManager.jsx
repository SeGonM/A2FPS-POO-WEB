import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

const emptySale = {
  id_cliente: '',
  id_producto: '',
  cantidad: 1,
}

function SaleManager() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptySale)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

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
      setMessage(`Venta registrada. Total: ${sale.total}`)
      setForm(emptySale)
      setProducts(await requestApi('/productos/disponibles'))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Ventas de mostrador</h1>
      {error && <p>{error}</p>}
      {message && <p>{message}</p>}
      {loading ? <p>Cargando...</p> : (
        <form onSubmit={saveSale}>
          <p><label>Cliente <select name="id_cliente" value={form.id_cliente} onChange={updateField} required>
            <option value="">Seleccione un cliente</option>
            {clients.map((client) => (
              <option key={client.id_cliente} value={client.id_cliente}>
                {client.nombre} - {client.documento}
              </option>
            ))}
          </select></label></p>
          <p><label>Producto <select name="id_producto" value={form.id_producto} onChange={updateField} required>
            <option value="">Seleccione un producto</option>
            {products.map((product) => (
              <option key={product.id_producto} value={product.id_producto}>
                {product.nombre} ({product.cantidad_disponible} disponibles)
              </option>
            ))}
          </select></label></p>
          <p><label>Cantidad <input type="number" name="cantidad" min="1" step="1" value={form.cantidad} onChange={updateField} required /></label></p>
          <button type="submit">Registrar venta</button>
        </form>
      )}
    </main>
  )
}

export default SaleManager
