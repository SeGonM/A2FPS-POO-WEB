import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestApi } from '../api'

function ShoppingCart({ cart, onChange, onPurchase }) {
  const [customer, setCustomer] = useState({
    nombre: '',
    documento: '',
    telefono: '',
    correo: '',
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateCustomer(event) {
    setCustomer({ ...customer, [event.target.name]: event.target.value })
  }

  function updateQuantity(productId, quantity) {
    const updatedCart = cart
      .map((item) => item.id_producto === productId
        ? { ...item, cantidad: Number(quantity) }
        : item)
      .filter((item) => item.cantidad > 0)
    onChange(updatedCart)
  }

  async function handlePurchase(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    try {
      await requestApi('/ventas/autoservicio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cliente: customer, lineas: cart }),
      })
      onPurchase()
      setCustomer({ nombre: '', documento: '', telefono: '', correo: '' })
      setMessage('Compra registrada correctamente.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Carrito</h1>
      <p><Link to="/catalogo">Volver al catálogo</Link></p>
      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
      {cart.length === 0 ? <p>El carrito está vacío.</p> : (
        <>
          <ul>
            {cart.map((item) => (
              <li key={item.id_producto}>
                <span>{item.nombre} - Precio: {item.precio_venta}</span>
                <label>
                  Cantidad:
                  <input
                    type="number"
                    min="1"
                    max={item.cantidad_disponible}
                    value={item.cantidad}
                    onChange={(event) => updateQuantity(item.id_producto, event.target.value)}
                  />
                </label>
                <button type="button" onClick={() => updateQuantity(item.id_producto, 0)}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={handlePurchase}>
            <h2>Datos del cliente</h2>
            {Object.keys(customer).map((field) => (
              <label key={field}>
                {field}:
                <input
                  name={field}
                  value={customer[field]}
                  onChange={updateCustomer}
                  required
                />
              </label>
            ))}
            <button type="submit" disabled={submitting}>
              {submitting ? 'Comprando...' : 'Comprar'}
            </button>
          </form>
        </>
      )}
    </main>
  )
}

export default ShoppingCart
