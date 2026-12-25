// Identificador único para enlazar el título con la sección.
import { useId } from 'react'
// Escala lineal de D3 que también interpola colores.
import { scaleLinear } from 'd3-scale'
// Formato de porcentaje.
import { formatPercent } from '../../../shared/format'
// Estado vacío.
import { StateMessage } from '../components/StateMessage'
// Tipo de cada fila de cohorte.
import type { CohortRow } from '../kpis/series'

// Meses de vida que muestra cada columna.
const CHECKPOINTS = [0, 3, 6, 9, 12]

// Escala secuencial de un solo tono: azul claro para retención baja y azul oscuro para alta.
const colorScale = scaleLinear<string>().domain([0.5, 1]).range(['#cce3fd', '#0e3d7e']).clamp(true)

// Elige texto blanco sobre fondos oscuros y casi negro sobre claros.
function textColor(retention: number): string {
  // Por encima del 75 % el azul ya es oscuro.
  return retention >= 0.75 ? '#ffffff' : '#0b0b0b'
// Cierre de textColor.
}

// Mapa de calor de retención por cohorte; es una tabla de verdad, así que ya es accesible.
export function CohortHeatmap({ rows }: { rows: CohortRow[] }) {
  // Id del título.
  const titleId = useId()
  // Marcado.
  return (
    // Tarjeta ancha.
    <section className="chart-card chart-card--wide" aria-labelledby={titleId}>
      {/* Cabecera. */}
      <header className="chart-card__header">
        {/* Textos. */}
        <div>
          {/* Título. */}
          <h3 id={titleId}>Retención por cohorte</h3>
          {/* Subtítulo. */}
          <p className="chart-card__subtitle">Clientes que siguen activos según el trimestre en que empezaron · más oscuro, más retención</p>
        {/* Cierre de los textos. */}
        </div>
      {/* Cierre de la cabecera. */}
      </header>
      {/* Vacío o tabla. */}
      {rows.length === 0 ? (
        // Estado vacío.
        <StateMessage kind="empty" title="Sin cohortes para este filtro" />
      // Tabla de calor.
      ) : (
        // Desplazamiento horizontal en pantallas estrechas.
        <div className="table-scroll">
          {/* Tabla con celdas coloreadas. */}
          <table className="heatmap">
            {/* Título accesible. */}
            <caption className="visually-hidden">Retención de clientes por cohorte trimestral</caption>
            {/* Encabezados. */}
            <thead>
              {/* Fila de encabezados. */}
              <tr>
                {/* Columna de la cohorte. */}
                <th scope="col">Cohorte</th>
                {/* Columna del tamaño. */}
                <th scope="col" className="is-numeric">Clientes</th>
                {/* Una columna por punto de control. */}
                {CHECKPOINTS.map((months) => <th key={months} scope="col" className="is-numeric">Mes {months}</th>)}
              {/* Cierre de la fila. */}
              </tr>
            {/* Cierre de los encabezados. */}
            </thead>
            {/* Cuerpo. */}
            <tbody>
              {/* Una fila por cohorte. */}
              {rows.map((row) => (
                // Fila con clave por trimestre.
                <tr key={row.cohort}>
                  {/* Nombre de la cohorte como encabezado de fila. */}
                  <th scope="row">{row.cohort}</th>
                  {/* Tamaño. */}
                  <td className="is-numeric">{row.size}</td>
                  {/* Celdas de retención. */}
                  {row.retention.map((value, index) => (
                    // Celda vacía si aún no se puede medir; coloreada si sí.
                    value === null ? <td key={CHECKPOINTS[index]} className="heatmap__empty">·</td> : <td key={CHECKPOINTS[index]} className="heatmap__cell" style={{ background: colorScale(value), color: textColor(value) }}>{formatPercent(value)}</td>
                  // Cierre del map.
                  ))}
                {/* Cierre de la fila. */}
                </tr>
              // Cierre del map.
              ))}
            {/* Cierre del cuerpo. */}
            </tbody>
          {/* Cierre de la tabla. */}
          </table>
        {/* Cierre del contenedor. */}
        </div>
      // Cierre del ternario.
      )}
    {/* Cierre de la sección. */}
    </section>
  // Cierre del JSX.
  )
// Cierre de CohortHeatmap.
}
