import { useEffect, useState } from 'react'
import { ArrowLeft, BarChart3, CircleDollarSign, Package, TrendingUp } from 'lucide-react'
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
import { SupplierComparisonChart } from './SupplierCharts'

function StatisticsDashboard() {
  const navigate = useNavigate()
  const [statistics, setStatistics] = useState({ ventas: [], alquileres: [] })
  const [suppliers, setSuppliers] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStatistics() {
      try {
        const [productStatistics, supplierStatistics] = await Promise.all([
          requestApi('/graficos/productos'),
          requestApi('/graficos/proveedores'),
        ])
        setStatistics(productStatistics)
        setSuppliers(supplierStatistics)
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

  const totalSold = statistics.ventas.reduce((total, product) => total + product.cantidad, 0)
  const totalRentals = statistics.alquileres.reduce((total, product) => total + product.cantidad, 0)
  const topSoldProduct = statistics.ventas[0]
  const topRentedProduct = statistics.alquileres[0]

  return (
    <main className="max-w-7xl">
      <button
        type="button"
        onClick={() => navigate('/menu')}
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />
        Volver al menú
      </button>

      <div className="mb-8">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent-hover">Resumen ejecutivo</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Panel de administrador</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Una vista general del movimiento de productos y proveedores de la tienda.
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores clave">
        <KpiCard icon={CircleDollarSign} label="Unidades vendidas" value={loading ? '...' : totalSold} />
        <KpiCard icon={TrendingUp} label="Producto más vendido" value={loading ? '...' : topSoldProduct?.nombre || 'Sin datos'} />
        <KpiCard icon={BarChart3} label="Alquileres registrados" value={loading ? '...' : totalRentals} />
        <KpiCard icon={Package} label="Producto más alquilado" value={loading ? '...' : topRentedProduct?.nombre || 'Sin datos'} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2" aria-label="Gráficos de administración">
        <ChartCard title="Productos más vendidos y alquilados" description="Comparativo de unidades registradas por producto.">
          {loading ? <ChartMessage>Cargando gráfico...</ChartMessage> : chartData.length === 0 ? (
            <ChartMessage>No hay datos de productos para mostrar.</ChartMessage>
          ) : (
            <div className="h-[360px] min-h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 12, right: 12, left: -16, bottom: 8 }}>
                  <CartesianGrid stroke="rgba(250, 250, 250, 0.08)" vertical={false} />
                  <XAxis dataKey="nombre" tick={{ fill: '#A1A1AA', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#A1A1AA', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }} />
                  <Legend wrapperStyle={{ color: '#A1A1AA', fontSize: 13 }} />
                  <Bar dataKey="vendidos" fill="#8B5CF6" name="Vendidos" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="alquilados" fill="#A78BFA" name="Alquilados" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Comparativo de proveedores" description="Cantidad total suministrada por proveedor.">
          {loading ? <ChartMessage>Cargando gráfico...</ChartMessage> : suppliers.length === 0 ? (
            <ChartMessage>No hay datos de proveedores para mostrar.</ChartMessage>
          ) : (
            <SupplierComparisonChart suppliers={suppliers} />
          )}
        </ChartCard>
      </section>
    </main>
  )
}

function KpiCard({ icon: Icon, label, value }) {
  return (
    <article className="rounded-xl border border-foreground/10 bg-surface p-5">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <span className="rounded-lg bg-accent/15 p-2.5 text-accent-hover">
          <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>
      <p className="truncate text-2xl font-semibold tracking-tight text-foreground" title={String(value)}>{value}</p>
    </article>
  )
}

function ChartCard({ title, description, children }) {
  return (
    <article className="rounded-xl border border-foreground/10 bg-surface p-6">
      <div className="mb-5">
        <h2 className="text-lg font-medium text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      {children}
    </article>
  )
}

function ChartMessage({ children }) {
  return (
    <div className="flex h-[360px] min-h-[280px] items-center justify-center rounded-lg border border-dashed border-foreground/10 text-sm text-muted">
      {children}
    </div>
  )
}

const tooltipStyle = {
  backgroundColor: '#1E1A27',
  border: '1px solid rgba(250, 250, 250, 0.12)',
  borderRadius: '0.5rem',
  color: '#FAFAFA',
}

export default StatisticsDashboard
