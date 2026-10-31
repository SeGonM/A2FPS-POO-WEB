import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { requestApi } from '../api'

function StatisticsDashboard() {
  const navigate = useNavigate()
  const [statistics, setStatistics] = useState({ ventas: [], alquileres: [] })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStatistics() {
      try {
        setStatistics(await requestApi('/graficos/productos'))
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setLoading(false)
      }
    }

    loadStatistics()
  }, [])

  const chartData = statistics.ventas.map((venta) => {
    const rental = statistics.alquileres.find(
      (item) => item.id_producto === venta.id_producto,
    )
    return {
      id_producto: venta.id_producto,
      nombre: venta.nombre,
      vendidos: venta.cantidad,
      alquilados: rental?.cantidad || 0,
    }
  })

  statistics.alquileres.forEach((alquiler) => {
    if (!chartData.some((item) => item.id_producto === alquiler.id_producto)) {
      chartData.push({
        id_producto: alquiler.id_producto,
        nombre: alquiler.nombre,
        vendidos: 0,
        alquilados: alquiler.cantidad,
      })
    }
  })

  return (
    <main>
      <p><button type="button" onClick={() => navigate('/menu')}>Volver al menú</button></p>
      <h1>Estadísticas de productos</h1>
      {error && <p>{error}</p>}
      {loading ? <p>Cargando...</p> : (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nombre" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="vendidos" fill="#8884d8" name="Vendidos" />
            <Bar dataKey="alquilados" fill="#82ca9d" name="Alquilados" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </main>
  )
}

export default StatisticsDashboard
