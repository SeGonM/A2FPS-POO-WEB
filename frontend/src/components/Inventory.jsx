import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi, buildImageUrl } from '../api'
import CategoryManager from './CategoryManager'
import ProductForm from './ProductForm'

function Inventory() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [editingProduct, setEditingProduct] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadInventory() {
    try {
      const [productData, categoryData] = await Promise.all([
        requestApi('/productos'),
        requestApi('/categorias'),
      ])
      setProducts(productData)
      setCategories(categoryData)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialInventory() {
      await loadInventory()
    }

    loadInitialInventory()
  }, [])

  async function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar el producto "${product.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/productos/${product.id_producto}`, { method: 'DELETE' })
      setProducts((current) => current.filter((item) => item.id_producto !== product.id_producto))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function handleSaved(savedProduct) {
    setProducts((current) => {
      const exists = current.some((item) => item.id_producto === savedProduct.id_producto)
      return exists
        ? current.map((item) => item.id_producto === savedProduct.id_producto ? savedProduct : item)
        : [...current, savedProduct].sort((a, b) => a.nombre.localeCompare(b.nombre))
    })
    setEditingProduct(null)
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Catálogo e inventario</h1>
      {error && <p>{error}</p>}
      <CategoryManager categories={categories} onChanged={setCategories} />
      <ProductForm
        key={editingProduct?.id_producto ?? 'new'}
        product={editingProduct}
        categories={categories}
        onSaved={handleSaved}
        onCancel={() => setEditingProduct(null)}
      />
      <h2>Productos</h2>
      {loading ? <p>Cargando...</p> : <table>
        <thead><tr><th>Imagen</th><th>Nombre</th><th>Tipo</th><th>Categoría</th><th>Venta</th><th>Alquiler</th><th>Disponibles</th><th>Acciones</th></tr></thead>
        <tbody>{products.map((product) => <tr key={product.id_producto}>
          <td>{product.imagen_url
            ? <img src={buildImageUrl(product.imagen_url)} alt={product.nombre} width="120" height="90" />
            : <span>Sin imagen</span>}</td>
          <td>{product.nombre}</td><td>{product.tipo_producto}</td><td>{product.categoria}</td>
          <td>{product.precio_venta}</td><td>{product.precio_alquiler}</td><td>{product.cantidad_disponible}</td>
          <td><button type="button" onClick={() => setEditingProduct(product)}>Editar</button> <button type="button" onClick={() => deleteProduct(product)}>Eliminar</button></td>
        </tr>)}</tbody>
      </table>}
    </main>
  )
}

export default Inventory
