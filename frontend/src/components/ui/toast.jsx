import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import ToastContext from './toast-context'

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(({ title, description, variant = 'default' }) => {
    const id = crypto.randomUUID()
    setToasts((currentToasts) => [...currentToasts, { id, title, description, variant }])
    return { id, dismiss: () => dismiss(id) }
  }, [dismiss])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
    </ToastContext.Provider>
  )
}

function Toast({ id, title, description, variant, onDismiss }) {
  useEffect(() => {
    const timeoutId = window.setTimeout(() => onDismiss(id), 5000)
    return () => window.clearTimeout(timeoutId)
  }, [id, onDismiss])

  return (
    <div
      role={variant === 'destructive' ? 'alert' : 'status'}
      className={`pointer-events-auto relative w-full max-w-sm rounded-xl border p-4 pr-10 shadow-2xl ${
        variant === 'destructive'
          ? 'border-red-400/30 bg-red-950/90 text-red-50'
          : 'border-accent/40 bg-surface text-foreground'
      }`}
    >
      <p className="font-medium">{title}</p>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Cerrar notificación"
        className="absolute right-3 top-3 rounded-md p-1 text-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export { Toast, ToastProvider }
