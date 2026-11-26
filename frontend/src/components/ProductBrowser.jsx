import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { buildImageUrl, requestApi } from '../api'
import { formatCurrency } from '../formatCurrency'
import ProductDetailDialog from './ProductDetailDialog'

const pageConfig = {
  VIDEOJUEGO: {
    title: 'Juegos',
    description: 'Explora videojuegos disponibles para comprar o alquilar.',
  },
  CONSOLA: {
    title: 'Consolas',
    description: 'Encuentra consolas disponibles para tu próxima partida.',
  },
}

function ProductBrowser({ type, onAddToCart }) {
  const [products, setProducts] = useState([])
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const config = pageConfig[type]

  const categories = useMemo(() => {
    const categoryMap = new Map()
    products.forEach((product) => {
      if (product.id_categoria && product.categoria) {
        categoryMap.set(product.id_categoria, product.categoria)
      }
    })
    return [...categoryMap.entries()].sort((first, second) => first[1].localeCompare(second[1]))
  }, [products])

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({ tipo: type })
    if (category) query.set('categoria', category)
    if (search.trim()) query.set('busqueda', search.trim())

    async function loadProducts() {
      setLoading(true)
      setError('')
      try {
        const data = await requestApi(`/productos/disponibles?${query.toString()}`, {
          signal: controller.signal,
        })
        setProducts(data)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [type, category, search])

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground sm:px-10 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-accent">{config.title}</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{config.title}</h1>
          <p className="mt-3 text-muted">{config.description}</p>
        </header>

        <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-foreground/10 bg-surface p-4 sm:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-lg border border-foreground/10 bg-background px-3 text-muted focus-within:border-accent">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Buscar productos</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre"
              className="w-full bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted"
            />
          </label>
          <label className="flex items-center gap-3 text-sm text-muted">
            <span>Categoría</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-lg border border-foreground/10 bg-background px-3 py-2 text-foreground outline-none focus:border-accent"
            >
              <option value="">Todas</option>
              {categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
        </div>

        {loading && <p className="rounded-2xl border border-foreground/10 bg-surface p-8 text-muted">Cargando productos...</p>}
        {!loading && error && <p role="alert" className="rounded-2xl border border-red-400/30 bg-red-50 p-8 text-red-700">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="rounded-2xl border border-foreground/10 bg-surface p-8 text-muted">
            No hay productos que coincidan con el filtro o búsqueda actual.
          </p>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <button
                type="button"
                key={product.id_producto}
                onClick={() => setSelectedProduct(product)}
                className="group overflow-hidden rounded-2xl border border-foreground/10 bg-surface text-left transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-xl hover:shadow-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="aspect-[4/5] overflow-hidden bg-background">
                  {product.imagen_url ? (
                    <img
                      src={buildImageUrl(product.imagen_url)}
                      alt={product.nombre}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-muted">Sin imagen</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-2 min-h-12 text-base font-medium text-foreground">{product.nombre}</h3>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
                    {product.descripcion || 'Sin descripción.'}
                  </p>
                  <p className="text-lg font-medium text-foreground">{formatCurrency(product.precio_venta)}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      <ProductDetailDialog
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={onAddToCart}
      />
    </main>
  )
}

export default ProductBrowser
