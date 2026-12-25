// Etiquetas de cada situación.
import { STATUS_LABELS } from '../kpis/formatKpi'
// Tipo de situación.
import type { KpiStatus } from '../types'

// Insignia con icono y texto: el color refuerza, pero nunca es la única pista.
export function StatusBadge({ status }: { status: KpiStatus }) {
  // Icono y texto de la situación.
  const { icon, label } = STATUS_LABELS[status]
  // Marcado.
  return (
    // La clase decide el color.
    <span className={`status-badge status-badge--${status}`}>
      {/* El icono es decorativo porque el texto ya lo dice. */}
      <span aria-hidden="true">{icon}</span> {label}
    {/* Cierre de la insignia. */}
    </span>
  // Cierre del JSX.
  )
// Cierre de StatusBadge.
}
