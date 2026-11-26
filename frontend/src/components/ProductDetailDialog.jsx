import { buildImageUrl } from '../api'
import { formatCurrency } from '../formatCurrency'
import {
  Dialog,
  DialogDescription,
  DialogContent,
  DialogTitle,
} from './ui/dialog'

function ProductDetailDialog({ product, onClose, onAddToCart }) {
  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="fixed left-1/2 top-1/2 z-[70] max-h-[85vh] w-[min(92vw,640px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-foreground/10 bg-surface p-6 text-foreground shadow-2xl focus:outline-none sm:p-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <DialogTitle className="text-2xl font-semibold tracking-tight">
                {product?.nombre}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-muted">
                Detalle del producto
                </DialogDescription>
            </div>
          </div>

          {product && (
            <div className="mt-6 grid gap-6 sm:grid-cols-[180px_1fr]">
              <div className="overflow-hidden rounded-xl bg-background">
                {product.imagen_url ? (
                  <img
                    src={buildImageUrl(product.imagen_url)}
                    alt={product.nombre}
                    className="h-48 w-full object-cover sm:h-56"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center text-sm text-muted sm:h-56">
                    Sin imagen
                  </div>
                )}
              </div>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted">Descripción</dt>
                  <dd className="mt-1 text-foreground">{product.descripcion || 'Sin descripción.'}</dd>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-muted">Categoría</dt>
                    <dd className="mt-1 text-foreground">{product.categoria}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Tipo</dt>
                    <dd className="mt-1 text-foreground">{product.tipo_producto}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-muted">Plataforma</dt>
                  <dd className="mt-1 text-foreground">{product.plataforma || 'No especificada'}</dd>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-muted">Precio de venta</dt>
                    <dd className="mt-1 text-lg font-medium text-foreground">{formatCurrency(product.precio_venta)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Precio de alquiler</dt>
                    <dd className="mt-1 text-foreground">{formatCurrency(product.precio_alquiler)}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-muted">Disponibilidad</dt>
                  <dd className="mt-1 text-foreground">
                    {product.cantidad_disponible} disponibles · {product.estado}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product)
                onClose()
              }}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              Añadir al carrito
            </button>
          </div>
      </DialogContent>
    </Dialog>
  )
}

export default ProductDetailDialog
