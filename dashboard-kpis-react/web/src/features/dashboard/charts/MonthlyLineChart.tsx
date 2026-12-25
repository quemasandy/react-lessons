// Piezas de Recharts para un gráfico de área o línea con meta.
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Formato corto del mes para el eje.
import { formatMonth, formatMonthShort } from '../../../shared/format'
// Tarjeta con tabla alternativa.
import { ChartCard } from '../components/ChartCard'
// Estilos comunes de ejes, cuadrícula y referencias.
import { AXIS_PROPS, CHART_HEIGHT, GRID_PROPS, REFERENCE_PROPS, referenceLabel } from './chartTheme'
// Tooltip propio.
import { ChartTooltip } from './ChartTooltip'

// Props del gráfico mensual de una sola serie.
type MonthlyLineChartProps = {
  // Título de la tarjeta.
  title: string
  // Subtítulo.
  subtitle?: string
  // Nombre de la serie en el tooltip y la tabla.
  seriesName: string
  // Datos mes a mes.
  rows: { month: string; value: number | null }[]
  // Formato de los valores.
  formatValue: (value: number) => string
  // Formato corto para el eje Y.
  formatAxis?: (value: number) => string
  // Meta opcional que se dibuja como línea discontinua.
  target?: { value: number; label: string }
  // Mes con una nota, por ejemplo la ronda de inversión.
  marker?: { month: string; label: string }
// Cierre de las props.
}

// Gráfico de una serie mensual con relleno suave, meta y tabla alternativa.
export function MonthlyLineChart({ title, subtitle, seriesName, rows, formatValue, formatAxis = formatValue, target, marker }: MonthlyLineChartProps) {
  // Un mes sin valor no cuenta como dato.
  const hasData = rows.some((row) => row.value !== null)
  // Marcado.
  return (
    // La tarjeta recibe filas vacías cuando no hay datos, para mostrar el estado vacío.
    <ChartCard title={title} subtitle={subtitle} rows={hasData ? rows : []} columns={[{ label: 'Mes', render: (row) => formatMonth(row.month) }, { label: seriesName, numeric: true, render: (row) => (row.value === null ? '—' : formatValue(row.value)) }]}>
      {/* El contenedor mide el ancho disponible y se lo pasa al gráfico. */}
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        {/* Gráfico de área: una línea de 2 px con un relleno muy suave. */}
        <AreaChart data={rows} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
          {/* Cuadrícula horizontal fina. */}
          <CartesianGrid {...GRID_PROPS} />
          {/* Eje de meses. */}
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...AXIS_PROPS} minTickGap={16} />
          {/* Eje de valores; `auto` deja que Recharts elija un rango cómodo. */}
          <YAxis tickFormatter={formatAxis} {...AXIS_PROPS} axisLine={false} width={72} domain={['auto', 'auto']} />
          {/* Tooltip con línea vertical que sigue al puntero. */}
          <Tooltip content={(props) => <ChartTooltip {...props} formatValue={formatValue} />} cursor={{ stroke: 'var(--axis)' }} />
          {/* Meta, si hay. */}
          {target && <ReferenceLine y={target.value} {...REFERENCE_PROPS} label={referenceLabel(target.label)} />}
          {/* Nota sobre un mes, si hay. */}
          {marker && <ReferenceLine x={marker.month} {...REFERENCE_PROPS} label={referenceLabel(marker.label)} />}
          {/* La serie; sin animación para que los cambios de filtro se sientan inmediatos. */}
          <Area type="monotone" dataKey="value" name={seriesName} stroke="var(--series-1)" strokeWidth={2} fill="var(--series-1)" fillOpacity={0.1} isAnimationActive={false} dot={false} activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }} />
        {/* Cierre del gráfico. */}
        </AreaChart>
      {/* Cierre del contenedor. */}
      </ResponsiveContainer>
    {/* Cierre de la tarjeta. */}
    </ChartCard>
  // Cierre del JSX.
  )
// Cierre de MonthlyLineChart.
}
