// Formato del mes para el encabezado.
import { formatMonth } from '../../../shared/format'

// Lo mínimo que Recharts entrega de cada serie en el tooltip.
type TooltipEntry = {
  // Nombre de la serie.
  name?: string | number
  // Valor de la serie en ese punto.
  value?: number | string | ReadonlyArray<number | string>
  // Color de la serie.
  color?: string
// Cierre del tipo.
}

// Props del tooltip propio.
type ChartTooltipProps = {
  // Si el puntero está sobre el gráfico.
  active?: boolean
  // Series en el punto señalado.
  payload?: ReadonlyArray<TooltipEntry>
  // Etiqueta del eje X (el mes o la categoría).
  label?: string | number
  // Cómo mostrar cada valor.
  formatValue: (value: number) => string
  // Si la etiqueta es un mes «AAAA-MM».
  labelIsMonth?: boolean
// Cierre de las props.
}

// Tooltip con el valor en negrita y el nombre de la serie después, con una rayita de su color.
export function ChartTooltip({ active, payload, label, formatValue, labelIsMonth = true }: ChartTooltipProps) {
  // Sin puntero o sin datos no se dibuja nada.
  if (!active || !payload || payload.length === 0) return null
  // Texto del encabezado.
  const title = typeof label === 'string' && labelIsMonth ? formatMonth(label) : String(label ?? '')
  // Marcado.
  return (
    // Caja del tooltip.
    <div className="chart-tooltip">
      {/* Mes o categoría. */}
      <p className="chart-tooltip__title">{title}</p>
      {/* Lista de series; React escapa el texto, así que los nombres no pueden inyectar HTML. */}
      <ul>
        {/* Una fila por serie. */}
        {payload.map((entry) => (
          // Fila con clave por nombre.
          <li key={String(entry.name)}>
            {/* Rayita del color de la serie. */}
            <span className="chart-tooltip__key" style={{ background: entry.color }} aria-hidden="true" />
            {/* Valor primero, porque es lo que se busca. */}
            <strong>{typeof entry.value === 'number' ? formatValue(entry.value) : '—'}</strong>
            {/* Nombre de la serie. */}
            <span>{entry.name}</span>
          {/* Cierre de la fila. */}
          </li>
        // Cierre del map.
        ))}
      {/* Cierre de la lista. */}
      </ul>
    {/* Cierre de la caja. */}
    </div>
  // Cierre del JSX.
  )
// Cierre de ChartTooltip.
}
