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
import StaffLayout from './components/StaffLayout'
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

function StaffPage({ children, employeeOnly = false, adminOnly = false }) {
  return (
    <ProtectedRoute employeeOnly={employeeOnly} adminOnly={adminOnly}>
      <StaffLayout>{children}</StaffLayout>
    </ProtectedRoute>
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
          <Route path="/menu" element={<StaffPage><Menu /></StaffPage>} />
          <Route path="/inventario" element={<StaffPage employeeOnly><Inventory /></StaffPage>} />
          <Route path="/clientes" element={<StaffPage employeeOnly><ClientManager /></StaffPage>} />
          <Route path="/alquileres" element={<StaffPage employeeOnly><RentalManager /></StaffPage>} />
          <Route path="/multas" element={<StaffPage employeeOnly><FineManager /></StaffPage>} />
          <Route path="/ventas" element={<StaffPage employeeOnly><SaleManager /></StaffPage>} />
          <Route path="/proveedores" element={<StaffPage adminOnly><SupplierManager /></StaffPage>} />
          <Route path="/suministros" element={<StaffPage adminOnly><SupplyManager /></StaffPage>} />
          <Route path="/estadisticas" element={<StaffPage adminOnly><StatisticsDashboard /></StaffPage>} />
          <Route path="/graficos-proveedores" element={<StaffPage adminOnly><SupplierCharts /></StaffPage>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </ToastProvider>
  )
}

export default App
