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

function SupplierComparisonChart({ suppliers }) {
  return (
    <div className="h-[360px] min-h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={suppliers} margin={{ top: 12, right: 12, left: -16, bottom: 8 }}>
          <CartesianGrid stroke="rgba(250, 250, 250, 0.08)" vertical={false} />
          <XAxis dataKey="nombre" tick={{ fill: '#A1A1AA', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: '#A1A1AA', fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1E1A27',
              border: '1px solid rgba(250, 250, 250, 0.12)',
              borderRadius: '0.5rem',
              color: '#FAFAFA',
            }}
            cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }}
          />
          <Bar dataKey="cantidad_suministrada" fill="#8B5CF6" name="Cantidad suministrada" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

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
    <main className="max-w-7xl">
      <p>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="text-sm text-muted transition-colors hover:text-accent-hover"
        >
          Volver al menú
        </button>
      </p>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-foreground">Gráficos de proveedores</h1>
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-100">{error}</p>}
      {loading ? (
        <div className="mt-8 rounded-xl border border-white/10 bg-surface px-6 py-12 text-center text-sm text-muted">
          Cargando gráficos...
        </div>
      ) : suppliers.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-white/15 bg-surface/50 px-6 py-12 text-center text-sm text-muted">
          Todavía no hay suministros registrados para comparar.
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-foreground/10 bg-surface p-6">
          <SupplierComparisonChart suppliers={suppliers} />
        </div>
      )}
    </main>
  )
}

export { SupplierComparisonChart }
export default SupplierCharts
