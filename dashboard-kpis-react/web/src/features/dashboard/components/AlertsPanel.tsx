// Fichas de los KPI.
import { getDefinition } from '../kpis/definitions'
// Formateo del valor y de la meta.
import { formatKpiValue, formatTarget } from '../kpis/formatKpi'
// Tipo del resumen.
import type { KpiSummary } from '../types'
// Insignia de situación.
import { StatusBadge } from './StatusBadge'

// Lista corta de lo que está peor frente a su meta, para empezar la reunión por ahí.
export function AlertsPanel({ summaries }: { summaries: KpiSummary[] }) {
  // Primero lo que está fuera de meta y luego lo que está cerca.
  const alerts = [...summaries.filter((item) => item.status === 'fuera'), ...summaries.filter((item) => item.status === 'riesgo')]
  // Marcado.
  return (
    // Sección con su título.
    <section className="alerts" aria-labelledby="alertas-titulo">
      {/* Título. */}
      <h2 id="alertas-titulo">Qué mirar primero</h2>
      {/* Mensaje si todo está bien. */}
      {alerts.length === 0 ? (
        // Todo en meta.
        <p className="alerts__ok">Todos los indicadores con meta están en meta en este período.</p>
      // Lista de alertas.
      ) : (
        // Lista sin viñetas.
        <ul className="alerts__list">
          {/* Una fila por KPI. */}
          {alerts.map((item) => (
            // Fila con clave por id.
            <li key={item.id}>
              {/* Situación con icono y texto. */}
              <StatusBadge status={item.status} />
              {/* Nombre del KPI. */}
              <span className="alerts__name">{getDefinition(item.id).label}</span>
              {/* Valor contra meta. */}
              <span className="alerts__value">{formatKpiValue(item.id, item.value)} · {formatTarget(item.id)}</span>
            {/* Cierre de la fila. */}
            </li>
          // Cierre del map.
          ))}
        {/* Cierre de la lista. */}
        </ul>
      // Cierre del ternario.
      )}
    {/* Cierre de la sección. */}
    </section>
  // Cierre del JSX.
  )
// Cierre de AlertsPanel.
}
