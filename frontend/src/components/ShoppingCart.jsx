import { Minus, PackageOpen, Plus, ShoppingCart as ShoppingCartIcon, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buildImageUrl, requestApi } from '../api'
import useToast from './ui/use-toast'

const emptyCustomer = {
  nombre: '',
  documento: '',
  telefono: '',
  correo: '',
}

function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`
}

function ShoppingCart({ cart, onChange, onPurchase }) {
  const [customer, setCustomer] = useState(emptyCustomer)
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  const total = cart.reduce(
    (sum, item) => sum + Number(item.precio_venta) * item.cantidad,
    0,
  )

  function updateCustomer(event) {
    setCustomer((currentCustomer) => ({
      ...currentCustomer,
      [event.target.name]: event.target.value,
    }))
  }

  function updateQuantity(productId, nextQuantity) {
    const item = cart.find((cartItem) => cartItem.id_producto === productId)
    if (!item) return

    const quantity = Math.min(
      Math.max(1, Number.parseInt(nextQuantity, 10) || 1),
      item.cantidad_disponible,
    )
    onChange(cart.map((cartItem) => (
      cartItem.id_producto === productId
        ? { ...cartItem, cantidad: quantity }
        : cartItem
    )))
  }

  function removeItem(productId) {
    onChange(cart.filter((item) => item.id_producto !== productId))
  }

  async function handlePurchase(event) {
    event.preventDefault()
    setSubmitting(true)

    try {
      await requestApi('/ventas/autoservicio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente: customer,
          lineas: cart.map(({ id_producto, cantidad }) => ({ id_producto, cantidad })),
        }),
      })
      onPurchase()
      setCustomer(emptyCustomer)
      toast({
        title: 'Compra confirmada',
        description: 'Tu compra fue registrada correctamente.',
      })
    } catch (requestError) {
      toast({
        title: 'No se pudo confirmar la compra',
        description: requestError.message,
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-background px-6 py-12 text-foreground sm:px-10 lg:px-14">
        <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-3xl flex-col items-center justify-center rounded-3xl border border-foreground/10 bg-surface px-6 py-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent/15 text-accent">
            <ShoppingCartIcon size={38} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-accent">Carrito</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Tu carrito está vacío</h1>
          <p className="mt-4 max-w-md text-muted">
            Explora nuestro catálogo y agrega tus videojuegos o consolas favoritas para comenzar.
          </p>
          <Link
            to="/juegos"
            className="mt-8 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Volver al catálogo
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground sm:px-10 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-accent">Tu selección</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Carrito</h1>
          <p className="mt-3 text-muted">Revisa tus productos y completa tus datos para confirmar la compra.</p>
        </header>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
          <section className="space-y-4" aria-label="Productos del carrito">
            {cart.map((item) => (
              <article
                key={item.id_producto}
                className="flex flex-col gap-5 rounded-2xl border border-foreground/10 bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-background sm:w-24">
                  {item.imagen_url ? (
                    <img
                      src={buildImageUrl(item.imagen_url)}
                      alt={item.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted">
                      <PackageOpen size={24} strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg font-medium">{item.nombre}</h2>
                  <p className="mt-1 text-sm text-muted">{formatPrice(item.precio_venta)} por unidad</p>
                  <p className="mt-3 text-sm font-medium text-foreground">
                    Subtotal: {formatPrice(Number(item.precio_venta) * item.cantidad)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
                  <div className="flex items-center rounded-lg border border-foreground/10 bg-background">
                    <button
                      type="button"
                      onClick={() => item.cantidad === 1
                        ? removeItem(item.id_producto)
                        : updateQuantity(item.id_producto, item.cantidad - 1)}
                      aria-label={`Reducir cantidad de ${item.nombre}`}
                      className="p-2 text-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-medium" aria-label="Cantidad">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id_producto, item.cantidad + 1)}
                      disabled={item.cantidad >= item.cantidad_disponible}
                      aria-label={`Aumentar cantidad de ${item.nombre}`}
                      className="p-2 text-muted transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id_producto)}
                    className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Quitar
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-2xl border border-foreground/10 bg-surface p-6">
            <div className="mb-6 flex items-center justify-between border-b border-foreground/10 pb-5">
              <h2 className="text-xl font-semibold">Datos de compra</h2>
              <span className="text-sm text-muted">{cart.length} {cart.length === 1 ? 'línea' : 'líneas'}</span>
            </div>
            <form onSubmit={handlePurchase} className="space-y-4">
              <p className="text-sm text-muted">Necesitamos estos datos para registrar tu compra.</p>
              {[
                ['nombre', 'Nombre completo', 'text'],
                ['documento', 'Documento', 'text'],
                ['telefono', 'Teléfono', 'tel'],
                ['correo', 'Correo electrónico', 'email'],
              ].map(([field, label, type]) => (
                <label key={field} className="block text-sm font-medium">
                  {label}
                  <input
                    type={type}
                    name={field}
                    value={customer[field]}
                    onChange={updateCustomer}
                    required
                    className="mt-2 w-full rounded-lg border border-foreground/10 bg-background px-3 py-2.5 text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
                  />
                </label>
              ))}
              <div className="mt-6 border-t border-foreground/10 pt-5">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-5 w-full rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {submitting ? 'Confirmando compra...' : 'Confirmar compra'}
                </button>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default ShoppingCart
