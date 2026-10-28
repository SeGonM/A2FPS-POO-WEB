import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import {
  authHeaders,
  clearSession,
  getToken,
  getUser,
  saveSession,
} from './auth'

const apiUrl = import.meta.env.VITE_API_URL

async function requestApi(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  })
  const data = response.status === 204 ? null : await response.json()

  if (!response.ok) {
    throw new Error(data?.error || 'No se pudo completar la operación.')
  }
  return data
}

function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre_usuario: username, password }),
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'No se pudo iniciar sesión.')
      saveSession(data)
      navigate('/menu', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Inicio de sesión</h1>
      <form onSubmit={handleSubmit}>
        <p><label>Usuario <input value={username} onChange={(event) => setUsername(event.target.value)} required /></label></p>
        <p><label>Contraseña <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label></p>
        <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Entrando...' : 'Entrar'}</button>
      </form>
      {error && <p>{error}</p>}
    </main>
  )
}

function PublicCatalog() {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${apiUrl}/productos/disponibles`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'No se pudo cargar el catálogo.')
        setProducts(data)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  return (
    <main>
      <h1>Catálogo público</h1>
      <p>Productos disponibles</p>
      {error && <p>{error}</p>}
      {loading ? <p>Cargando...</p> : products.length === 0 ? <p>No hay productos disponibles.</p> : (
        <ul>
          {products.map((product) => <li key={product.id_producto}>
            <h2>{product.nombre}</h2>
            <p>Tipo: {product.tipo_producto}</p>
            <p>Categoría: {product.categoria}</p>
            {product.descripcion && <p>{product.descripcion}</p>}
            {product.imagen_url && <img src={product.imagen_url} alt={product.nombre} />}
            <p>Precio de venta: {product.precio_venta}</p>
            <p>Disponibles: {product.cantidad_disponible}</p>
          </li>)}
        </ul>
      )}
      <p><a href="/login">Acceso del personal</a></p>
    </main>
  )
}

const emptyProduct = {
  id_categoria: '',
  tipo_producto: 'VIDEOJUEGO',
  nombre: '',
  descripcion: '',
  imagen_url: '',
  plataforma: '',
  precio_venta: '',
  precio_alquiler: '',
  cantidad_disponible: 0,
  estado: 'DISPONIBLE',
}

function ProductForm({ product, categories, onSaved, onCancel }) {
  const [form, setForm] = useState(product || emptyProduct)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setForm(product || emptyProduct)
    setError('')
  }, [product])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const isEditing = Boolean(product)

    try {
      const saved = await requestApi(isEditing ? `/productos/${product.id_producto}` : '/productos', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_categoria: Number(form.id_categoria),
          precio_venta: Number(form.precio_venta),
          precio_alquiler: Number(form.precio_alquiler),
          cantidad_disponible: Number(form.cantidad_disponible),
        }),
      })
      onSaved(saved)
      if (!isEditing) setForm(emptyProduct)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2>
      <p><label>Categoría <select name="id_categoria" value={form.id_categoria} onChange={updateField} required>
        <option value="">Seleccione una categoría</option>
        {categories.map((category) => <option key={category.id_categoria} value={category.id_categoria}>{category.nombre}</option>)}
      </select></label></p>
      <p><label>Tipo <select name="tipo_producto" value={form.tipo_producto} onChange={updateField}>
        <option value="VIDEOJUEGO">Videojuego</option>
        <option value="CONSOLA">Consola</option>
      </select></label></p>
      <p><label>Nombre <input name="nombre" value={form.nombre} onChange={updateField} required /></label></p>
      <p><label>Descripción <textarea name="descripcion" value={form.descripcion || ''} onChange={updateField} /></label></p>
      <p><label>Imagen (URL) <input name="imagen_url" value={form.imagen_url || ''} onChange={updateField} /></label></p>
      <p><label>Plataforma <input name="plataforma" value={form.plataforma || ''} onChange={updateField} /></label></p>
      <p><label>Precio de venta <input type="number" min="0" step="0.01" name="precio_venta" value={form.precio_venta} onChange={updateField} required /></label></p>
      <p><label>Precio de alquiler <input type="number" min="0" step="0.01" name="precio_alquiler" value={form.precio_alquiler} onChange={updateField} required /></label></p>
      <p><label>Cantidad disponible <input type="number" min="0" step="1" name="cantidad_disponible" value={form.cantidad_disponible} onChange={updateField} required /></label></p>
      <p><label>Estado <select name="estado" value={form.estado} onChange={updateField}>
        <option value="DISPONIBLE">Disponible</option>
        <option value="ALQUILADO">Alquilado</option>
        <option value="RESERVADO">Reservado</option>
      </select></label></p>
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar'}</button>
      {product && <button type="button" onClick={onCancel}>Cancelar</button>}
      {error && <p>{error}</p>}
    </form>
  )
}

function CategoryManager({ categories, onChanged }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  async function addCategory(event) {
    event.preventDefault()
    setError('')
    try {
      const category = await requestApi('/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: name, descripcion: description }),
      })
      onChanged([...categories, category].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      setName('')
      setDescription('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/categorias/${category.id_categoria}`, { method: 'DELETE' })
      onChanged(categories.filter((item) => item.id_categoria !== category.id_categoria))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section>
      <h2>Categorías</h2>
      <form onSubmit={addCategory}>
        <input placeholder="Nombre" value={name} onChange={(event) => setName(event.target.value)} required />
        <input placeholder="Descripción" value={description} onChange={(event) => setDescription(event.target.value)} />
        <button type="submit">Agregar categoría</button>
      </form>
      <ul>{categories.map((category) => <li key={category.id_categoria}>{category.nombre} <button type="button" onClick={() => deleteCategory(category)}>Eliminar</button></li>)}</ul>
      {error && <p>{error}</p>}
    </section>
  )
}

function Inventory() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [editingProduct, setEditingProduct] = useState(null)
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

  useEffect(() => { loadInventory() }, [])

  async function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar el producto "${product.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/productos/${product.id_producto}`, { method: 'DELETE' })
      setProducts((current) => current.filter((item) => item.id_producto !== product.id_producto))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function handleSaved(savedProduct) {
    setProducts((current) => {
      const exists = current.some((item) => item.id_producto === savedProduct.id_producto)
      return exists
        ? current.map((item) => item.id_producto === savedProduct.id_producto ? savedProduct : item)
        : [...current, savedProduct].sort((a, b) => a.nombre.localeCompare(b.nombre))
    })
    setEditingProduct(null)
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Catálogo e inventario</h1>
      {error && <p>{error}</p>}
      <CategoryManager categories={categories} onChanged={setCategories} />
      <ProductForm product={editingProduct} categories={categories} onSaved={handleSaved} onCancel={() => setEditingProduct(null)} />
      <h2>Productos</h2>
      {loading ? <p>Cargando...</p> : <table>
        <thead><tr><th>Nombre</th><th>Tipo</th><th>Categoría</th><th>Venta</th><th>Alquiler</th><th>Disponibles</th><th>Acciones</th></tr></thead>
        <tbody>{products.map((product) => <tr key={product.id_producto}>
          <td>{product.nombre}</td><td>{product.tipo_producto}</td><td>{product.categoria}</td>
          <td>{product.precio_venta}</td><td>{product.precio_alquiler}</td><td>{product.cantidad_disponible}</td>
          <td><button type="button" onClick={() => setEditingProduct(product)}>Editar</button> <button type="button" onClick={() => deleteProduct(product)}>Eliminar</button></td>
        </tr>)}</tbody>
      </table>}
    </main>
  )
}

function Menu() {
  const navigate = useNavigate()
  const user = getUser()
  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <main>
      <h1>Menú principal</h1>
      <p>Usuario: {user?.nombre_usuario}</p>
      <p>Rol: {user?.rol}</p>
      {user?.rol === 'EMPLEADO' && <section>
        <h2>Opciones de empleado</h2>
        <ul><li><button type="button" onClick={() => navigate('/inventario')}>Catálogo e inventario</button></li><li>Clientes</li><li>Alquileres y devoluciones</li><li>Ventas de mostrador</li></ul>
      </section>}
      {user?.rol === 'ADMINISTRADOR' && <section><h2>Opciones de administrador</h2><ul><li>Proveedores</li><li>Estadísticas</li><li>Gráficos de proveedores</li></ul></section>}
      <button type="button" onClick={handleLogout}>Cerrar sesión</button>
    </main>
  )
}

function ProtectedRoute({ children, employeeOnly = false }) {
  const user = getUser()
  if (!getToken()) return <Navigate to="/login" replace />
  if (employeeOnly && user?.rol !== 'EMPLEADO') return <Navigate to="/menu" replace />
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicCatalog />} />
        <Route path="/catalogo" element={<PublicCatalog />} />
        <Route path="/login" element={<Login />} />
        <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
        <Route path="/inventario" element={<ProtectedRoute employeeOnly><Inventory /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
