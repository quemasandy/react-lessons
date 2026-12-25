// Fichas de los KPI.
import { getDefinition } from '../kpis/definitions'
// Formateo de valor, meta y cambio.
import { formatDelta, formatKpiValue, formatTarget } from '../kpis/formatKpi'
// Tipos.
import type { KpiSummary, MarketFilter } from '../types'
// Minigráfico de tendencia.
import { Sparkline } from './Sparkline'
// Insignia de situación.
import { StatusBadge } from './StatusBadge'

// Props de la tarjeta.
type KpiCardProps = {
  // Valores calculados del KPI.
  summary: KpiSummary
  // Texto del período de comparación, por ejemplo «6 meses anteriores».
  comparisonLabel: string
  // Mercado elegido, para avisar cuando el KPI es de toda la empresa.
  market: MarketFilter
  // La tarjeta principal se dibuja más grande.
  hero?: boolean
// Cierre de las props.
}

// Flecha de cada dirección de cambio.
const ARROWS = { up: '▲', down: '▼', flat: '■' } as const

// Tarjeta de un KPI: valor, cambio, meta, tendencia y explicación.
export function KpiCard({ summary, comparisonLabel, market, hero = false }: KpiCardProps) {
  // Ficha del KPI con su nombre y explicación.
  const definition = getDefinition(summary.id)
  // Cambio frente al período anterior.
  const delta = formatDelta(summary.id, summary.value, summary.previous)
  // Texto de la meta.
  const target = formatTarget(summary.id)
  // Valor formateado.
  const value = formatKpiValue(summary.id, summary.value)
  // Primer y último valor conocidos de la serie, para describir la tendencia.
  const known = summary.series.filter((point) => point.value !== null)
  // Frase de la tendencia para lectores de pantalla.
  const trendLabel = known.length >= 2 ? `Tendencia de ${definition.label}: de ${formatKpiValue(summary.id, known[0].value)} a ${formatKpiValue(summary.id, known[known.length - 1].value)}` : ''
  // Marcado.
  return (
    // `article` porque cada tarjeta se entiende sola.
    <article className={hero ? 'kpi-card kpi-card--hero' : 'kpi-card'} aria-label={definition.label}>
      {/* Cabecera con el nombre. */}
      <header className="kpi-card__header">
        {/* Nombre del KPI. */}
        <h3 className="kpi-card__label">{definition.label}</h3>
        {/* Aviso cuando el filtro de mercado no aplica a este KPI. */}
        {definition.scope === 'empresa' && market !== 'TODOS' && <span className="kpi-card__scope">Toda la empresa</span>}
      {/* Cierre de la cabecera. */}
      </header>
      {/* Valor principal. */}
      <p className="kpi-card__value">{value}</p>
      {/* Cambio frente al período anterior, o el motivo de no tenerlo. */}
      {delta ? (
        // Párrafo con color según si el cambio es bueno.
        <p className={`kpi-card__delta kpi-card__delta--${delta.tone}`}>
          {/* Flecha decorativa. */}
          <span aria-hidden="true">{ARROWS[delta.direction]}</span> {delta.text} <span className="kpi-card__muted">vs. {comparisonLabel}</span>
        {/* Cierre del cambio. */}
        </p>
      // Sin comparación posible.
      ) : (
        // Explica por qué no hay cambio.
        <p className="kpi-card__delta kpi-card__muted">Sin período anterior comparable</p>
      // Cierre del ternario.
      )}
      {/* Meta y situación. */}
      <div className="kpi-card__footer">
        {/* Situación frente a la meta. */}
        <StatusBadge status={summary.status} />
        {/* Texto de la meta, si existe. */}
        {target && <span className="kpi-card__muted">{target}</span>}
      {/* Cierre del pie. */}
      </div>
      {/* Tendencia del período. */}
      <Sparkline values={summary.series.map((point) => point.value)} label={trendLabel} />
      {/* Explicación desplegable sin JavaScript extra: <details> ya abre y cierra solo. */}
      <details className="kpi-card__details">
        {/* Texto del botón que despliega. */}
        <summary>Cómo se calcula</summary>
        {/* Qué es. */}
        <p>{definition.what}</p>
        {/* Fórmula. */}
        <p><strong>Cálculo:</strong> {definition.how}</p>
        {/* Para qué sirve. */}
        <p><strong>Decisión:</strong> {definition.decision}</p>
      {/* Cierre del desplegable. */}
      </details>
    {/* Cierre de la tarjeta. */}
    </article>
  // Cierre del JSX.
  )
// Cierre de KpiCard.
}
