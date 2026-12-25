// Piezas de Recharts para barras apiladas al 100 %.
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Formatos.
import { formatInteger, formatMonth, formatMonthShort } from '../../../shared/format'
// Tarjeta con tabla alternativa.
import { ChartCard } from '../components/ChartCard'
// Tipo de cada punto.
import type { NpsPoint } from '../kpis/series'
// Estilos comunes.
import { AXIS_PROPS, CHART_HEIGHT, GRID_PROPS } from './chartTheme'
// Tooltip propio.
import { ChartTooltip } from './ChartTooltip'

// Grupos de respuestas: paleta divergente, azul bueno, gris neutro y rojo malo.
const GROUPS = [
  // Notas 9 y 10.
  { key: 'promotores', name: 'Promotores', color: 'var(--diverging-good)' },
  // Notas 7 y 8.
  { key: 'pasivos', name: 'Pasivos', color: 'var(--diverging-mid)' },
  // Notas 0 a 6.
  { key: 'detractores', name: 'Detractores', color: 'var(--diverging-bad)' },
// Cierre de los grupos.
] as const

// Porcentaje entero con símbolo.
function percentLabel(value: number): string {
  // Sin decimales para que el gráfico se lea rápido.
  return `${formatInteger(value)} %`
// Cierre de percentLabel.
}

// Composición mensual de la encuesta NPS.
export function NpsChart({ rows }: { rows: NpsPoint[] }) {
  // Marcado.
  return (
    // Tarjeta con tabla que incluye el NPS calculado.
    <ChartCard title="Encuesta NPS" subtitle="Porcentaje de respuestas por grupo; NPS = promotores − detractores" rows={rows} columns={[{ label: 'Mes', render: (row) => formatMonth(row.month) }, ...GROUPS.map((group) => ({ label: group.name, numeric: true, render: (row: NpsPoint) => percentLabel(row[group.key]) })), { label: 'NPS', numeric: true, render: (row) => formatInteger(row.nps) }]}>
      {/* Contenedor que mide el ancho. */}
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        {/* Barras que suman 100 en cada mes. */}
        <BarChart data={rows} margin={{ top: 16, right: 16, bottom: 0, left: 0 }} barCategoryGap="30%">
          {/* Cuadrícula. */}
          <CartesianGrid {...GRID_PROPS} />
          {/* Meses. */}
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...AXIS_PROPS} minTickGap={8} />
          {/* Eje fijo de 0 a 100 % con marcas cada 25. */}
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={percentLabel} {...AXIS_PROPS} axisLine={false} width={56} />
          {/* Tooltip por mes. */}
          <Tooltip content={(props) => <ChartTooltip {...props} formatValue={percentLabel} />} cursor={{ fill: 'var(--hover)' }} />
          {/* Leyenda. */}
          <Legend iconType="square" wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} />
          {/* Una barra por grupo, apiladas; el borde del color de la superficie separa los tramos. */}
          {GROUPS.map((group) => <Bar key={group.key} dataKey={group.key} name={group.name} stackId="nps" fill={group.color} stroke="var(--surface)" strokeWidth={1} maxBarSize={24} isAnimationActive={false} />)}
        {/* Cierre del gráfico. */}
        </BarChart>
      {/* Cierre del contenedor. */}
      </ResponsiveContainer>
    {/* Cierre de la tarjeta. */}
    </ChartCard>
  // Cierre del JSX.
  )
// Cierre de NpsChart.
}
