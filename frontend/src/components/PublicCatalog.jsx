import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../api'

function PublicCatalog({ onAddToCart, cartCount }) {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${apiUrl}/productos/disponibles`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'No se pudo cargar el catálogo.')
        setProducts(data)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  return (
    <main>
      <h1>Catálogo público</h1>
      <p><Link to="/carrito">Carrito ({cartCount})</Link></p>
      <p>Productos disponibles</p>
      {error && <p>{error}</p>}
      {loading ? <p>Cargando...</p> : products.length === 0 ? <p>No hay productos disponibles.</p> : (
        <ul>
          {products.map((product) => <li key={product.id_producto}>
            <h2>{product.nombre}</h2>
            <p>Tipo: {product.tipo_producto}</p>
            <p>Categoría: {product.categoria}</p>
            {product.descripcion && <p>{product.descripcion}</p>}
            {product.imagen_url && <img src={product.imagen_url} alt={product.nombre} />}
            <p>Precio de venta: {product.precio_venta}</p>
            <p>Disponibles: {product.cantidad_disponible}</p>
            <button type="button" onClick={() => onAddToCart(product)}>
              Añadir al carrito
            </button>
          </li>)}
        </ul>
      )}
      <p><Link to="/login">Acceso del personal</Link></p>
    </main>
  )
}

export default PublicCatalog
