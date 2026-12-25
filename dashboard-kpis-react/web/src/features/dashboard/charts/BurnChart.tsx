// Piezas de Recharts para barras.
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Formatos.
import { formatCompactCurrency, formatCurrency, formatMonth, formatMonthShort } from '../../../shared/format'
// Tarjeta con tabla alternativa.
import { ChartCard } from '../components/ChartCard'
// Estilos comunes.
import { AXIS_PROPS, CHART_HEIGHT, GRID_PROPS, REFERENCE_PROPS, referenceLabel } from './chartTheme'
// Tooltip propio.
import { ChartTooltip } from './ChartTooltip'

// Props del gráfico de burn.
type BurnChartProps = {
  // Burn de cada mes.
  rows: { month: string; value: number | null }[]
  // Meta de burn máximo.
  target: number
// Cierre de las props.
}

// Burn neto mensual de toda la empresa con su tope.
export function BurnChart({ rows, target }: BurnChartProps) {
  // Hay datos si algún mes tiene valor.
  const hasData = rows.some((row) => row.value !== null)
  // Marcado.
  return (
    // Tarjeta.
    <ChartCard title="Burn neto mensual" subtitle="Toda la empresa · gastos menos ingresos" rows={hasData ? rows : []} columns={[{ label: 'Mes', render: (row) => formatMonth(row.month) }, { label: 'Burn neto', numeric: true, render: (row) => (row.value === null ? '—' : formatCurrency(row.value)) }]}>
      {/* Contenedor que mide el ancho. */}
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        {/* Barras mensuales. */}
        <BarChart data={rows} margin={{ top: 16, right: 16, bottom: 0, left: 0 }} barCategoryGap="30%">
          {/* Cuadrícula. */}
          <CartesianGrid {...GRID_PROPS} />
          {/* Meses. */}
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...AXIS_PROPS} minTickGap={8} />
          {/* Dinero compacto. */}
          <YAxis tickFormatter={formatCompactCurrency} {...AXIS_PROPS} axisLine={false} width={72} />
          {/* Tooltip por barra. */}
          <Tooltip content={(props) => <ChartTooltip {...props} formatValue={formatCurrency} />} cursor={{ fill: 'var(--hover)' }} />
          {/* Barras con esquinas redondeadas solo en el extremo de datos. */}
          <Bar dataKey="value" name="Burn neto" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          {/* Tope de burn; va después de las barras para quedar por encima. */}
          <ReferenceLine y={target} {...REFERENCE_PROPS} label={referenceLabel(`Tope ${formatCompactCurrency(target)}`)} />
        {/* Cierre del gráfico. */}
        </BarChart>
      {/* Cierre del contenedor. */}
      </ResponsiveContainer>
    {/* Cierre de la tarjeta. */}
    </ChartCard>
  // Cierre del JSX.
  )
// Cierre de BurnChart.
}
