import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ClientHeader from './components/ClientHeader'
import ClientSidebar from './components/ClientSidebar'
import ClientManager from './components/ClientManager'
import FineManager from './components/FineManager'
import Home from './components/Home'
import Inventory from './components/Inventory'
import Login from './components/Login'
import Menu from './components/Menu'
import ProductCatalog from './components/PublicCatalog'
import ProductBrowser from './components/ProductBrowser'
import ProtectedRoute from './components/ProtectedRoute'
import RentalManager from './components/RentalManager'
import SaleManager from './components/SaleManager'
import ShoppingCart from './components/ShoppingCart'
import StatisticsDashboard from './components/StatisticsDashboard'
import SupplierManager from './components/SupplierManager'
import SupplyManager from './components/SupplyManager'
import SupplierCharts from './components/SupplierCharts'
import { ToastProvider } from './components/ui/toast'
import Toaster from './components/ui/toaster'

function ClientPage({ children, cartCount }) {
  return (
    <>
      <ClientHeader cartCount={cartCount} />
      <ClientSidebar />
      <div className="ml-56 min-h-screen pt-16">
        {children}
      </div>
    </>
  )
}

function App() {
  const [cart, setCart] = useState([])

  function addToCart(product) {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.id_producto === product.id_producto)
      if (existingItem) {
        return currentCart.map((item) => item.id_producto === product.id_producto
          ? { ...item, cantidad: Math.min(item.cantidad + 1, product.cantidad_disponible) }
          : item)
      }
      return [...currentCart, { ...product, cantidad: 1 }]
    })
  }

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={<ClientPage cartCount={cart.length}><Home /></ClientPage>}
          />
          <Route
            path="/catalogo"
            element={(
              <ClientPage cartCount={cart.length}>
                <ProductCatalog onAddToCart={addToCart} cartCount={cart.length} />
              </ClientPage>
            )}
          />
          <Route
            path="/juegos"
            element={(
              <ClientPage cartCount={cart.length}>
                <ProductBrowser type="VIDEOJUEGO" onAddToCart={addToCart} />
              </ClientPage>
            )}
          />
          <Route
            path="/consolas"
            element={(
              <ClientPage cartCount={cart.length}>
                <ProductBrowser type="CONSOLA" onAddToCart={addToCart} />
              </ClientPage>
            )}
          />
          <Route
            path="/carrito"
            element={(
              <ClientPage cartCount={cart.length}>
                <ShoppingCart
                  cart={cart}
                  onChange={setCart}
                  onPurchase={() => setCart([])}
                />
              </ClientPage>
            )}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
          <Route path="/inventario" element={<ProtectedRoute employeeOnly><Inventory /></ProtectedRoute>} />
          <Route path="/clientes" element={<ProtectedRoute employeeOnly><ClientManager /></ProtectedRoute>} />
          <Route path="/alquileres" element={<ProtectedRoute employeeOnly><RentalManager /></ProtectedRoute>} />
          <Route path="/multas" element={<ProtectedRoute employeeOnly><FineManager /></ProtectedRoute>} />
          <Route path="/ventas" element={<ProtectedRoute employeeOnly><SaleManager /></ProtectedRoute>} />
          <Route path="/proveedores" element={<ProtectedRoute adminOnly><SupplierManager /></ProtectedRoute>} />
          <Route path="/suministros" element={<ProtectedRoute adminOnly><SupplyManager /></ProtectedRoute>} />
          <Route path="/estadisticas" element={<ProtectedRoute adminOnly><StatisticsDashboard /></ProtectedRoute>} />
          <Route path="/graficos-proveedores" element={<ProtectedRoute adminOnly><SupplierCharts /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </ToastProvider>
  )
}

export default App
