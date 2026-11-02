import { LogIn, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'

function ClientHeader({ cartCount }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-16 bg-background/95 px-6 py-3 backdrop-blur-sm sm:px-10">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between">
        <Link
          to="/"
          className="text-xl font-semibold tracking-[-0.04em] text-foreground transition-colors hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          A2FPS
        </Link>
        <div className="flex items-center gap-5">
          <Link
            to="/carrito"
            aria-label={`Abrir carrito${cartCount ? `, ${cartCount} productos` : ''}`}
            className="relative text-foreground transition-colors hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <ShoppingCart size={21} strokeWidth={1.8} />
            {cartCount > 0 && (
              <span className="absolute -right-3 -top-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-foreground">
                {cartCount}
              </span>
            )}
          </Link>
          <Link
            to="/login"
            aria-label="Acceso del personal"
            className="text-foreground transition-colors hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <LogIn size={21} strokeWidth={1.8} />
          </Link>
        </div>
      </div>
    </header>
  )
}

export default ClientHeader
