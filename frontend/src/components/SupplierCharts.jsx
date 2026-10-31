import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { requestApi } from '../api'

function SupplierCharts() {
  const navigate = useNavigate()
  const [suppliers, setSuppliers] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadSuppliers() {
      try {
        setSuppliers(await requestApi('/graficos/proveedores'))
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadSuppliers()
  }, [])

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Gráficos de proveedores</h1>
      {error && <p>{error}</p>}
      {loading ? <p>Cargando...</p> : (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={suppliers}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nombre" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar
              dataKey="cantidad_suministrada"
              fill="#8884d8"
              name="Cantidad suministrada"
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </main>
  )
}

export default SupplierCharts
