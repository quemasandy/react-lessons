// Hooks de React: estado local e identificador único estable.
import { useId, useState, type ReactNode } from 'react'
// Mensaje de estado vacío.
import { StateMessage } from './StateMessage'

// Columna de la tabla alternativa al gráfico.
export type TableColumn<Row> = {
  // Encabezado visible.
  label: string
  // Cómo obtener el texto de la celda.
  render: (row: Row) => string
  // Alinea a la derecha las columnas numéricas.
  numeric?: boolean
// Cierre de TableColumn.
}

// Props de la tarjeta de gráfico; `Row` es el tipo de cada fila de datos.
type ChartCardProps<Row> = {
  // Título del gráfico.
  title: string
  // Subtítulo con la unidad o el alcance.
  subtitle?: string
  // Filas de datos; si está vacía se muestra el estado vacío.
  rows: Row[]
  // Columnas de la tabla alternativa.
  columns: TableColumn<Row>[]
  // Gráfico a dibujar.
  children: ReactNode
  // Ocupa dos columnas en pantallas anchas.
  wide?: boolean
// Cierre de las props.
}

// Tarjeta reutilizable: título, gráfico y un botón para ver los mismos datos como tabla.
export function ChartCard<Row>({ title, subtitle, rows, columns, children, wide = false }: ChartCardProps<Row>) {
  // Si se está mostrando la tabla en lugar del gráfico.
  const [showTable, setShowTable] = useState(false)
  // Id para conectar el título con la sección.
  const titleId = useId()
  // Marcado.
  return (
    // La sección se nombra con su título.
    <section className={wide ? 'chart-card chart-card--wide' : 'chart-card'} aria-labelledby={titleId}>
      {/* Cabecera con título y botón. */}
      <header className="chart-card__header">
        {/* Textos de la cabecera. */}
        <div>
          {/* Título. */}
          <h3 id={titleId}>{title}</h3>
          {/* Subtítulo opcional. */}
          {subtitle && <p className="chart-card__subtitle">{subtitle}</p>}
        {/* Cierre de los textos. */}
        </div>
        {/* Alterna entre gráfico y tabla; aria-pressed comunica el estado del botón. */}
        {rows.length > 0 && (
          // Botón de alternancia.
          <button type="button" className="ghost-button" aria-pressed={showTable} onClick={() => setShowTable((value) => !value)}>
            {/* Texto según el estado. */}
            {showTable ? 'Ver gráfico' : 'Ver tabla'}
          {/* Cierre del botón. */}
          </button>
        // Cierre de la condición.
        )}
      {/* Cierre de la cabecera. */}
      </header>
      {/* Contenido: vacío, tabla o gráfico. */}
      {rows.length === 0 ? (
        // Estado vacío.
        <StateMessage kind="empty" title="Sin datos para este filtro">Prueba otro período o mercado.</StateMessage>
      // Tabla.
      ) : showTable ? (
        // Contenedor con desplazamiento horizontal en pantallas estrechas.
        <div className="table-scroll">
          {/* Tabla simple con los mismos datos del gráfico. */}
          <table className="data-table">
            {/* Título accesible de la tabla. */}
            <caption className="visually-hidden">{title}</caption>
            {/* Encabezados. */}
            <thead>
              {/* Fila de encabezados. */}
              <tr>
                {/* Una celda por columna. */}
                {columns.map((column) => <th key={column.label} scope="col" className={column.numeric ? 'is-numeric' : undefined}>{column.label}</th>)}
              {/* Cierre de la fila. */}
              </tr>
            {/* Cierre de los encabezados. */}
            </thead>
            {/* Cuerpo. */}
            <tbody>
              {/* Una fila por dato; el índice sirve de clave porque la lista no se reordena. */}
              {rows.map((row, index) => (
                // Fila.
                <tr key={index}>
                  {/* Una celda por columna. */}
                  {columns.map((column) => <td key={column.label} className={column.numeric ? 'is-numeric' : undefined}>{column.render(row)}</td>)}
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
      // Gráfico.
      ) : (
        // Contenedor con alto fijo que ya incluye el eje X.
        <div className="chart-card__plot">{children}</div>
      // Cierre del ternario.
      )}
    {/* Cierre de la sección. */}
    </section>
  // Cierre del JSX.
  )
// Cierre de ChartCard.
}
