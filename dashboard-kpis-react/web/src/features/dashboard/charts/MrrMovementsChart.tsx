// Piezas de Recharts para barras apiladas.
import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Formatos.
import { formatCompactCurrency, formatCurrency, formatMonth, formatMonthShort } from '../../../shared/format'
// Tarjeta con tabla alternativa.
import { ChartCard } from '../components/ChartCard'
// Tipo de cada punto.
import type { MrrMovementPoint } from '../kpis/series'
// Estilos comunes.
import { AXIS_PROPS, CHART_HEIGHT, GRID_PROPS } from './chartTheme'
// Tooltip propio.
import { ChartTooltip } from './ChartTooltip'

// Series del puente de MRR, en orden de apilado: lo que suma arriba del cero y lo que resta debajo.
const SERIES = [
  // Clientes nuevos.
  { key: 'nuevo', name: 'Nuevo', color: 'var(--series-1)' },
  // Ampliaciones.
  { key: 'expansion', name: 'Expansión', color: 'var(--series-2)' },
  // Reducciones de plan.
  { key: 'contraccion', name: 'Contracción', color: 'var(--series-3)' },
  // Cancelaciones.
  { key: 'churn', name: 'Churn', color: 'var(--series-4)' },
// Cierre de las series.
] as const

// Cuánto MRR entró y salió cada mes y por qué.
export function MrrMovementsChart({ rows }: { rows: MrrMovementPoint[] }) {
  // Hay datos si algún mes tuvo movimiento.
  const hasData = rows.some((row) => row.nuevo !== 0 || row.churn !== 0)
  // Marcado.
  return (
    // Tarjeta con tabla de cinco columnas.
    <ChartCard
      // Título.
      title="Movimientos del MRR"
      // Subtítulo que explica el signo.
      subtitle="Lo que suma va sobre cero; lo que resta, debajo"
      // Filas o vacío.
      rows={hasData ? rows : []}
      // Columnas de la tabla.
      columns={[{ label: 'Mes', render: (row) => formatMonth(row.month) }, ...SERIES.map((series) => ({ label: series.name, numeric: true, render: (row: MrrMovementPoint) => formatCurrency(row[series.key]) })), { label: 'Neto', numeric: true, render: (row) => formatCurrency(row.neto) }]}
    // Cierre de las props.
    >
      {/* Contenedor que mide el ancho. */}
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        {/* `stackOffset="sign"` apila los positivos hacia arriba y los negativos hacia abajo. */}
        <BarChart data={rows} stackOffset="sign" margin={{ top: 16, right: 16, bottom: 0, left: 0 }} barCategoryGap="30%">
          {/* Cuadrícula. */}
          <CartesianGrid {...GRID_PROPS} />
          {/* Meses. */}
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...AXIS_PROPS} minTickGap={8} />
          {/* Dinero compacto. */}
          <YAxis tickFormatter={formatCompactCurrency} {...AXIS_PROPS} axisLine={false} width={72} />
          {/* Tooltip por mes. */}
          <Tooltip content={(props) => <ChartTooltip {...props} formatValue={formatCurrency} />} cursor={{ fill: 'var(--hover)' }} />
          {/* Leyenda con cuadrados, igual que las barras. */}
          <Legend iconType="square" wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} />
          {/* Línea del cero. */}
          <ReferenceLine y={0} stroke="var(--axis)" />
          {/* Una barra por serie en la misma pila; el borde del color de la superficie deja 2 px de aire entre tramos. */}
          {SERIES.map((series) => (
            // Barra con ancho máximo de 24 px.
            <Bar key={series.key} dataKey={series.key} name={series.name} stackId="mrr" fill={series.color} stroke="var(--surface)" strokeWidth={1} maxBarSize={24} isAnimationActive={false} />
          // Cierre del map.
          ))}
        {/* Cierre del gráfico. */}
        </BarChart>
      {/* Cierre del contenedor. */}
      </ResponsiveContainer>
    {/* Cierre de la tarjeta. */}
    </ChartCard>
  // Cierre del JSX.
  )
// Cierre de MrrMovementsChart.
}
