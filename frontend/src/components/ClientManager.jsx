import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

const emptyClient = {
  nombre: '',
  documento: '',
  telefono: '',
  correo: '',
}

function ClientManager() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [form, setForm] = useState(emptyClient)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadClients() {
    try {
      setClients(await requestApi('/clientes'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialClients() {
      await loadClients()
    }

    loadInitialClients()
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function startEditing(client) {
    setEditingId(client.id_cliente)
    setForm({
      nombre: client.nombre,
      documento: client.documento,
      telefono: client.telefono,
      correo: client.correo,
    })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyClient)
  }

  async function saveClient(event) {
    event.preventDefault()
    setError('')
    const path = editingId ? `/clientes/${editingId}` : '/clientes'
    const method = editingId ? 'PUT' : 'POST'

    try {
      const savedClient = await requestApi(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setClients((current) => editingId
        ? current.map((client) => client.id_cliente === editingId ? savedClient : client)
        : [...current, savedClient].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      resetForm()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteClient(client) {
    if (!window.confirm(`¿Eliminar al cliente "${client.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/clientes/${client.id_cliente}`, { method: 'DELETE' })
      setClients((current) => current.filter((item) => item.id_cliente !== client.id_cliente))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Clientes</h1>
      {error && <p>{error}</p>}
      <form onSubmit={saveClient}>
        <h2>{editingId ? 'Editar cliente' : 'Registrar cliente'}</h2>
        {Object.keys(emptyClient).map((field) => (
          <label key={field}>
            {field}:
            <input name={field} value={form[field]} onChange={updateField} required />
          </label>
        ))}
        <button type="submit">{editingId ? 'Guardar cambios' : 'Registrar cliente'}</button>
        {editingId && <button type="button" onClick={resetForm}>Cancelar</button>}
      </form>
      <h2>Clientes registrados</h2>
      {loading ? <p>Cargando...</p> : (
        <table>
          <thead><tr><th>Nombre</th><th>Documento</th><th>Teléfono</th><th>Correo</th><th>Acciones</th></tr></thead>
          <tbody>{clients.map((client) => (
            <tr key={client.id_cliente}>
              <td>{client.nombre}</td>
              <td>{client.documento}</td>
              <td>{client.telefono}</td>
              <td>{client.correo}</td>
              <td>
                <button type="button" onClick={() => startEditing(client)}>Editar</button>
                <button type="button" onClick={() => deleteClient(client)}>Eliminar</button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </main>
  )
}

export default ClientManager
