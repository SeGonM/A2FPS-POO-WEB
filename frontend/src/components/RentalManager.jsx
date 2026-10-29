import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

const emptyRental = {
  id_cliente: '',
  id_producto: '',
  fecha_inicio: '',
  fecha_devolucion_prevista: '',
}

function RentalManager() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [rentals, setRentals] = useState([])
  const [form, setForm] = useState(emptyRental)
  const [returnDates, setReturnDates] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadData() {
    try {
      const [clientData, productData, rentalData] = await Promise.all([
        requestApi('/clientes'),
        requestApi('/productos/disponibles'),
        requestApi('/alquileres'),
      ])
      setClients(clientData)
      setProducts(productData)
      setRentals(rentalData)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function saveRental(event) {
    event.preventDefault()
    setError('')
    try {
      const rental = await requestApi('/alquileres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_cliente: Number(form.id_cliente),
          id_producto: Number(form.id_producto),
        }),
      })
      setRentals((current) => [...current, rental])
      setForm(emptyRental)
      setProducts(await requestApi('/productos/disponibles'))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function saveReturn(rental) {
    setError('')
    try {
      const returned = await requestApi(`/alquileres/${rental.id_alquiler}/devoluciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fecha_real: returnDates[rental.id_alquiler] }),
      })
      setRentals((current) => current.filter((item) => item.id_alquiler !== rental.id_alquiler))
      setReturnDates((current) => {
        const next = { ...current }
        delete next[rental.id_alquiler]
        return next
      })
      setProducts(await requestApi('/productos/disponibles'))
      window.alert(`Devolución registrada. Días de retraso: ${returned.dias_retraso}`)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Alquileres y devoluciones</h1>
      {error && <p>{error}</p>}
      <form onSubmit={saveRental}>
        <h2>Registrar alquiler</h2>
        <p><label>Cliente <select name="id_cliente" value={form.id_cliente} onChange={updateField} required>
          <option value="">Seleccione un cliente</option>
          {clients.map((client) => <option key={client.id_cliente} value={client.id_cliente}>{client.nombre} - {client.documento}</option>)}
        </select></label></p>
        <p><label>Producto <select name="id_producto" value={form.id_producto} onChange={updateField} required>
          <option value="">Seleccione un producto</option>
          {products.map((product) => <option key={product.id_producto} value={product.id_producto}>{product.nombre} ({product.cantidad_disponible} disponibles)</option>)}
        </select></label></p>
        <p><label>Fecha de inicio <input type="date" name="fecha_inicio" value={form.fecha_inicio} onChange={updateField} required /></label></p>
        <p><label>Devolución prevista <input type="date" name="fecha_devolucion_prevista" value={form.fecha_devolucion_prevista} onChange={updateField} required /></label></p>
        <button type="submit">Registrar alquiler</button>
      </form>

      <h2>Alquileres activos</h2>
      {loading ? <p>Cargando...</p> : rentals.length === 0 ? <p>No hay alquileres activos.</p> : (
        <table>
          <thead><tr><th>Cliente</th><th>Producto</th><th>Inicio</th><th>Devolución prevista</th><th>Devolución</th></tr></thead>
          <tbody>{rentals.map((rental) => <tr key={rental.id_alquiler}>
            <td>{rental.cliente?.nombre}</td>
            <td>{rental.producto?.nombre}</td>
            <td>{rental.fecha_inicio}</td>
            <td>{rental.fecha_devolucion_prevista}</td>
            <td>
              <input
                type="date"
                value={returnDates[rental.id_alquiler] || ''}
                onChange={(event) => setReturnDates({ ...returnDates, [rental.id_alquiler]: event.target.value })}
                required
              />
              <button type="button" onClick={() => saveReturn(rental)} disabled={!returnDates[rental.id_alquiler]}>Registrar devolución</button>
            </td>
          </tr>)}</tbody>
        </table>
      )}
    </main>
  )
}

export default RentalManager
