import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Inventory from './components/Inventory'
import Login from './components/Login'
import Menu from './components/Menu'
import ProductCatalog from './components/PublicCatalog'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProductCatalog />} />
        <Route path="/catalogo" element={<ProductCatalog />} />
        <Route path="/login" element={<Login />} />
        <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
        <Route path="/inventario" element={<ProtectedRoute employeeOnly><Inventory /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
