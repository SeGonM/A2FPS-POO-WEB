import { AlertTriangle, Boxes, PackagePlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { requestApi } from '../api'
import { formatCurrency } from '../formatCurrency'
import CategoryManager from './CategoryManager'
import ProductForm from './ProductForm'

function Inventory() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [editingProduct, setEditingProduct] = useState(null)
  const [isProductFormOpen, setIsProductFormOpen] = useState(false)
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
    loadInventory()
  }, [])

  function openNewProductForm() {
    setError('')
    setEditingProduct(null)
    setIsProductFormOpen(true)
  }

  function openEditProductForm(product) {
    setError('')
    setEditingProduct(product)
    setIsProductFormOpen(true)
  }

  function closeProductForm() {
    setEditingProduct(null)
    setIsProductFormOpen(false)
  }

  async function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar el producto "${product.nombre}"? Esta acción no se puede deshacer.`)) return
    setError('')
    try {
      await requestApi(`/productos/${product.id_producto}`, { method: 'DELETE' })
      setProducts((current) => current.filter((item) => item.id_producto !== product.id_producto))
    } catch (requestError) {
      const message = requestError.message.includes('historial')
        ? requestError.message
        : requestError.message
      setError(message)
    }
  }

  function handleSaved(savedProduct) {
    setProducts((current) => {
      const exists = current.some((item) => item.id_producto === savedProduct.id_producto)
      return exists
        ? current.map((item) => item.id_producto === savedProduct.id_producto ? savedProduct : item)
        : [...current, savedProduct].sort((a, b) => a.nombre.localeCompare(b.nombre))
    })
    closeProductForm()
  }

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3 text-accent">
            <Boxes size={22} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Operación</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">Inventario</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Administra los productos, existencias y categorías de la tienda.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewProductForm}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <PackagePlus size={18} strokeWidth={1.8} aria-hidden="true" />
          Nuevo producto
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 shrink-0 text-red-300" size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <CategoryManager categories={categories} onChanged={setCategories} />

      <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Productos registrados</h2>
            <p className="mt-1 text-sm text-muted">{products.length} producto{products.length === 1 ? '' : 's'} en el inventario</p>
          </div>
        </div>
        {loading ? (
          <p className="px-6 py-12 text-center text-sm text-muted">Cargando inventario...</p>
        ) : products.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">Todavía no hay productos registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-foreground/10 bg-surface text-xs uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-6 py-4 font-medium">Nombre</th>
                  <th className="px-6 py-4 font-medium">Tipo</th>
                  <th className="px-6 py-4 font-medium">Categoría</th>
                  <th className="px-6 py-4 font-medium">Precio</th>
                  <th className="px-6 py-4 font-medium">Stock</th>
                  <th className="px-6 py-4 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((product) => (
                  <tr key={product.id_producto} className="transition-colors hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium text-foreground">{product.nombre}</td>
                    <td className="px-6 py-4 text-muted">{product.tipo_producto === 'VIDEOJUEGO' ? 'Videojuego' : 'Consola'}</td>
                    <td className="px-6 py-4 text-muted">{product.categoria}</td>
                    <td className="px-6 py-4 text-foreground">{formatCurrency(product.precio_venta)}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${product.cantidad_disponible > 0 ? 'bg-accent/15 text-accent-hover' : 'bg-red-400/10 text-red-300'}`}>
                        {product.cantidad_disponible} disponible{product.cantidad_disponible === 1 ? '' : 's'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button type="button" onClick={() => openEditProductForm(product)} className="mr-4 text-sm font-medium text-accent-hover transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                        Editar
                      </button>
                      <button type="button" onClick={() => deleteProduct(product)} className="text-sm font-medium text-red-300 transition-colors hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isProductFormOpen && (
        <ProductForm
          key={editingProduct?.id_producto ?? 'new'}
          product={editingProduct}
          categories={categories}
          onSaved={handleSaved}
          onCancel={closeProductForm}
        />
      )}
    </main>
  )
}

export default Inventory
