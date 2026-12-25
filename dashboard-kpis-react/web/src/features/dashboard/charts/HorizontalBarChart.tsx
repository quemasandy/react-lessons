// Piezas de Recharts para barras horizontales.
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Tarjeta con tabla alternativa.
import { ChartCard } from '../components/ChartCard'
// Estilos comunes.
import { AXIS_PROPS } from './chartTheme'
// Tooltip propio.
import { ChartTooltip } from './ChartTooltip'

// Una barra: nombre, valor y color opcional.
type HorizontalBar = { name: string; value: number; color?: string }

// Props del gráfico.
type HorizontalBarChartProps = {
  // Título de la tarjeta.
  title: string
  // Subtítulo.
  subtitle?: string
  // Barras en el orden en que se dibujan, de arriba hacia abajo.
  rows: HorizontalBar[]
  // Nombre de la columna de valores en la tabla.
  valueLabel: string
  // Formato de los valores.
  formatValue: (value: number) => string
// Cierre de las props.
}

// Alto de cada fila del gráfico, en píxeles.
const ROW_HEIGHT = 44

// Barras horizontales con el valor al final de cada una; sirven para embudos y rankings.
export function HorizontalBarChart({ title, subtitle, rows, valueLabel, formatValue }: HorizontalBarChartProps) {
  // Marcado.
  return (
    // Tarjeta con tabla alternativa.
    <ChartCard title={title} subtitle={subtitle} rows={rows} columns={[{ label: 'Nombre', render: (row) => row.name }, { label: valueLabel, numeric: true, render: (row) => formatValue(row.value) }]}>
      {/* El alto crece con el número de filas. */}
      <ResponsiveContainer width="100%" height={rows.length * ROW_HEIGHT + 24}>
        {/* `layout="vertical"` pone las categorías en el eje Y. */}
        <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 72, bottom: 8, left: 8 }}>
          {/* Eje numérico oculto: el valor ya va escrito al final de cada barra. */}
          <XAxis type="number" hide />
          {/* Eje de nombres. */}
          <YAxis type="category" dataKey="name" {...AXIS_PROPS} axisLine={false} width={150} />
          {/* Tooltip por barra. */}
          <Tooltip content={(props) => <ChartTooltip {...props} formatValue={formatValue} labelIsMonth={false} />} cursor={{ fill: 'var(--hover)' }} />
          {/* Barras de 24 px con el extremo redondeado. */}
          <Bar dataKey="value" name={valueLabel} radius={[0, 4, 4, 0]} barSize={24} isAnimationActive={false}>
            {/* Color de cada barra; si no trae uno, usa el primero de la paleta. */}
            {rows.map((row) => <Cell key={row.name} fill={row.color ?? 'var(--series-1)'} />)}
            {/* Valor al final de la barra, en color de texto. */}
            <LabelList dataKey="value" position="right" formatter={(value) => (typeof value === 'number' ? formatValue(value) : '')} fill="var(--text-primary)" fontSize={12} />
          {/* Cierre de las barras. */}
          </Bar>
        {/* Cierre del gráfico. */}
        </BarChart>
      {/* Cierre del contenedor. */}
      </ResponsiveContainer>
    {/* Cierre de la tarjeta. */}
    </ChartCard>
  // Cierre del JSX.
  )
// Cierre de HorizontalBarChart.
}
