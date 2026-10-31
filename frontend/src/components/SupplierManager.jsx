import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

const emptySupplier = {
  nombre: '',
  telefono: '',
  correo: '',
}

function SupplierManager() {
  const navigate = useNavigate()
  const [suppliers, setSuppliers] = useState([])
  const [form, setForm] = useState(emptySupplier)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadSuppliers() {
    try {
      setSuppliers(await requestApi('/proveedores'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialSuppliers() {
      await loadSuppliers()
    }

    loadInitialSuppliers()
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function startEditing(supplier) {
    setEditingId(supplier.id_proveedor)
    setForm({
      nombre: supplier.nombre,
      telefono: supplier.telefono || '',
      correo: supplier.correo || '',
    })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptySupplier)
  }

  async function saveSupplier(event) {
    event.preventDefault()
    setError('')
    const path = editingId ? `/proveedores/${editingId}` : '/proveedores'
    const method = editingId ? 'PUT' : 'POST'

    try {
      const savedSupplier = await requestApi(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setSuppliers((current) => editingId
        ? current.map((supplier) => supplier.id_proveedor === editingId ? savedSupplier : supplier)
        : [...current, savedSupplier].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      resetForm()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteSupplier(supplier) {
    if (!window.confirm(`¿Eliminar al proveedor "${supplier.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/proveedores/${supplier.id_proveedor}`, { method: 'DELETE' })
      setSuppliers((current) => current.filter((item) => item.id_proveedor !== supplier.id_proveedor))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Proveedores</h1>
      {error && <p>{error}</p>}
      <form onSubmit={saveSupplier}>
        <h2>{editingId ? 'Editar proveedor' : 'Registrar proveedor'}</h2>
        <label>Nombre: <input name="nombre" value={form.nombre} onChange={updateField} required /></label>
        <label>Teléfono: <input name="telefono" value={form.telefono} onChange={updateField} /></label>
        <label>Correo: <input name="correo" type="email" value={form.correo} onChange={updateField} /></label>
        <button type="submit">{editingId ? 'Guardar cambios' : 'Registrar proveedor'}</button>
        {editingId && <button type="button" onClick={resetForm}>Cancelar</button>}
      </form>
      <h2>Proveedores registrados</h2>
      {loading ? <p>Cargando...</p> : (
        <table>
          <thead><tr><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Acciones</th></tr></thead>
          <tbody>{suppliers.map((supplier) => (
            <tr key={supplier.id_proveedor}>
              <td>{supplier.nombre}</td>
              <td>{supplier.telefono}</td>
              <td>{supplier.correo}</td>
              <td>
                <button type="button" onClick={() => startEditing(supplier)}>Editar</button>
                <button type="button" onClick={() => deleteSupplier(supplier)}>Eliminar</button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </main>
  )
}

export default SupplierManager
