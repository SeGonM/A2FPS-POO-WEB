import { BarChart3 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { buildImageUrl, requestApi } from '../api'
import { formatCurrency } from '../formatCurrency'
import useReveal from '../hooks/useReveal'

function ProductImage({ product, className }) {
  return product.imagen ? (
    <img
      src={buildImageUrl(product.imagen)}
      alt={product.nombre}
      className={className}
    />
  ) : (
    <div className={`${className} flex items-center justify-center bg-background text-sm text-muted`}>
      Sin imagen
    </div>
  )
}

function TrendingProducts() {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [sectionRef, isVisible] = useReveal()

  useEffect(() => {
    async function loadTrendingProducts() {
      try {
        setProducts(await requestApi('/productos/tendencias'))
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadTrendingProducts()
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="tendencias-titulo"
      className={`mx-auto max-w-7xl px-6 py-20 transition-all duration-[800ms] ease-out sm:px-10 lg:py-28 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-accent">Tendencias</p>
          <h2 id="tendencias-titulo" className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Lo más vendido
          </h2>
        </div>
        <BarChart3 aria-hidden="true" className="text-accent" size={28} strokeWidth={1.5} />
      </div>

      {loading && (
        <div className="rounded-2xl border border-foreground/10 bg-surface p-8 text-muted">
          Cargando tendencias...
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-2xl border border-foreground/10 bg-surface p-8 text-muted">
          {error}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="rounded-2xl border border-foreground/10 bg-surface p-8 text-muted">
          Todavía no hay ventas registradas para mostrar tendencias.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="space-y-5">
          <article className="flex flex-col overflow-hidden rounded-2xl border border-accent/40 bg-surface sm:flex-row">
            <ProductImage
              product={products[0]}
              className="h-56 w-full shrink-0 object-cover sm:w-1/3"
            />
            <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
              <span className="inline-flex rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent-hover">
                Más vendido
              </span>
              <h3 className="mt-4 text-2xl font-semibold text-foreground">{products[0].nombre}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
                {products[0].descripcion || 'Sin descripción.'}
              </p>
              <p className="mt-3 text-lg text-foreground">{formatCurrency(products[0].precio)}</p>
              <p className="mt-2 text-sm text-muted">
                {products[0].cantidad_vendida} {products[0].cantidad_vendida === 1 ? 'unidad vendida' : 'unidades vendidas'}
              </p>
            </div>
          </article>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(1).map((product) => (
              <article
                key={`${product.nombre}-${product.precio}`}
                className="overflow-hidden rounded-2xl border border-foreground/10 bg-surface transition-colors hover:border-accent/50"
              >
                <ProductImage
                  product={product}
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="line-clamp-2 min-h-12 text-lg font-medium text-foreground">{product.nombre}</h3>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
                    {product.descripcion || 'Sin descripción.'}
                  </p>
                  <p className="mt-3 text-base text-foreground">{formatCurrency(product.precio)}</p>
                  <p className="mt-1 text-sm text-muted">{product.cantidad_vendida} vendidas</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default TrendingProducts
