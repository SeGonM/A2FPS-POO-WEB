import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestApi } from '../api'

function FineManager() {
  const navigate = useNavigate()
  const [fines, setFines] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadFines() {
      try {
        setFines(await requestApi('/multas'))
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }
    loadFines()
  }, [])

  async function markAsPaid(fine) {
    setError('')
    try {
      const updatedFine = await requestApi(`/multas/${fine.id_multa}/pagar`, {
        method: 'PATCH',
      })
      setFines((current) => current.map((item) => (
        item.id_multa === updatedFine.id_multa
          ? { ...item, ...updatedFine }
          : item
      )))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Multas</h1>
      {error && <p>{error}</p>}
      {loading ? <p>Cargando...</p> : fines.length === 0 ? <p>No hay multas registradas.</p> : (
        <table>
          <thead><tr><th>Alquiler</th><th>Cliente</th><th>Producto</th><th>Días de retraso</th><th>Valor</th><th>Motivo</th><th>Estado</th><th>Acción</th></tr></thead>
          <tbody>{fines.map((fine) => (
            <tr key={fine.id_multa}>
              <td>{fine.id_alquiler}</td>
              <td>{fine.cliente?.nombre}</td>
              <td>{fine.producto?.nombre}</td>
              <td>{fine.dias_retraso}</td>
              <td>{fine.valor}</td>
              <td>{fine.motivo || 'Sin motivo'}</td>
              <td>{fine.estado}</td>
              <td>{fine.estado === 'PENDIENTE' && (
                <button type="button" onClick={() => markAsPaid(fine)}>Marcar como pagada</button>
              )}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </main>
  )
}

export default FineManager
