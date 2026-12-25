// Piezas de Recharts para un gráfico de líneas.
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Formatos.
import { formatCompactCurrency, formatCurrency, formatMonth, formatMonthShort } from '../../../shared/format'
// Tipo de mercado.
import type { MarketCode } from '../../../data/types'
// Tarjeta con tabla alternativa.
import { ChartCard } from '../components/ChartCard'
// Datos y orden de mercados.
import { MARKET_ORDER, type MrrByMarketPoint } from '../kpis/series'
// Nombres de los mercados.
import { MARKET_OPTIONS } from '../types'
// Estilos comunes.
import { AXIS_PROPS, CHART_HEIGHT, GRID_PROPS, MARKET_COLORS } from './chartTheme'
// Tooltip propio.
import { ChartTooltip } from './ChartTooltip'

// Nombre visible de un mercado.
function marketName(code: MarketCode): string {
  // Busca en las opciones del filtro; el código es el respaldo.
  return MARKET_OPTIONS.find((option) => option.value === code)?.label ?? code
// Cierre de marketName.
}

// MRR mensual por mercado: una línea por país con su color fijo.
export function MrrByMarketChart({ rows }: { rows: MrrByMarketPoint[] }) {
  // Mercados que tienen algún dato en el período, en el orden fijo.
  const markets = MARKET_ORDER.filter((market) => rows.some((row) => row[market] !== undefined))
  // Marcado.
  return (
    // Tarjeta ancha porque es el gráfico principal.
    <ChartCard
      // Título.
      title="MRR por mercado"
      // Subtítulo.
      subtitle="Ingreso recurrente mensual al cierre de cada mes, en dólares"
      // Sin mercados no hay datos.
      rows={markets.length > 0 ? rows : []}
      // Columnas: mes y un mercado por columna.
      columns={[{ label: 'Mes', render: (row) => formatMonth(row.month) }, ...markets.map((market) => ({ label: marketName(market), numeric: true, render: (row: MrrByMarketPoint) => (row[market] === undefined ? '—' : formatCurrency(row[market])) }))]}
      // Ocupa dos columnas.
      wide
    // Cierre de las props.
    >
      {/* Contenedor que mide el ancho. */}
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        {/* Gráfico de líneas. */}
        <LineChart data={rows} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
          {/* Cuadrícula. */}
          <CartesianGrid {...GRID_PROPS} />
          {/* Meses. */}
          <XAxis dataKey="month" tickFormatter={formatMonthShort} {...AXIS_PROPS} minTickGap={16} />
          {/* Dinero compacto. */}
          <YAxis tickFormatter={formatCompactCurrency} {...AXIS_PROPS} axisLine={false} width={72} />
          {/* Un solo tooltip con todos los mercados del mes. */}
          <Tooltip content={(props) => <ChartTooltip {...props} formatValue={formatCurrency} />} cursor={{ stroke: 'var(--axis)' }} />
          {/* Leyenda solo con dos o más series. */}
          {markets.length > 1 && <Legend iconType="plainline" wrapperStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} />}
          {/* Una línea por mercado. */}
          {markets.map((market) => (
            // Línea de 2 px; los meses antes del lanzamiento quedan sin dibujar.
            <Line key={market} type="monotone" dataKey={market} name={marketName(market)} stroke={MARKET_COLORS[market]} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }} isAnimationActive={false} />
          // Cierre del map.
          ))}
        {/* Cierre del gráfico. */}
        </LineChart>
      {/* Cierre del contenedor. */}
      </ResponsiveContainer>
    {/* Cierre de la tarjeta. */}
    </ChartCard>
  // Cierre del JSX.
  )
// Cierre de MrrByMarketChart.
}
