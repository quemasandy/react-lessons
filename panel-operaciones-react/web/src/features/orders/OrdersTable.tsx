// Utilidades de formato compartidas por toda la aplicación.
import { formatCurrency, formatTime } from '../../shared/format'
// Componente que pinta el estado con color.
import { StatusBadge } from './StatusBadge'
// Tipos del pedido y del orden.
import type { Order, OrderSortField, SortDirection } from './types'

// Props de la tabla: los datos y el orden actual, más la función para pedir otro orden.
type OrdersTableProps = {
  // Pedidos de la página actual.
  orders: Order[]
  // Columna por la que se ordena.
  sortBy: OrderSortField
  // Dirección del orden.
  sortDir: SortDirection
  // Avisa al padre de que se pulsó una columna.
  onSort: (field: OrderSortField) => void
  // Pedido abierto en el detalle, si hay uno.
  selectedId: string | null
  // Avisa al padre de que se eligió un pedido.
  onSelect: (id: string) => void
  // Ids de filas que se resaltan por un cambio reciente.
  highlightIds: string[]
// Cierre del tipo de props.
}

// Props del encabezado ordenable.
type SortableHeaderProps = {
  // Texto visible de la columna.
  label: string
  // Columna que representa.
  field: OrderSortField
  // Columna ordenada ahora.
  sortBy: OrderSortField
  // Dirección actual.
  sortDir: SortDirection
  // Avisa del clic.
  onSort: (field: OrderSortField) => void
  // Clase CSS opcional, por ejemplo para alinear números.
  className?: string
// Cierre del tipo de props.
}

// Encabezado con un botón que cambia el orden; es un componente pequeño porque se repite tres veces.
function SortableHeader({ label, field, sortBy, sortDir, onSort, className }: SortableHeaderProps) {
  // ¿Esta columna es la ordenada?
  const isActive = sortBy === field
  // Valor de `aria-sort` que leen los lectores de pantalla.
  const ariaSort = isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'
  // Flecha que indica la dirección, solo en la columna activa.
  const arrow = isActive ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''
  // Marcado del encabezado.
  return (
    // Celda de encabezado con su estado de orden.
    <th scope="col" aria-sort={ariaSort} className={className}>
      {/* Botón para que se pueda ordenar también con el teclado. */}
      <button type="button" className="sort-button" onClick={() => onSort(field)}>{label}{arrow}</button>
    {/* Cierre de la celda. */}
    </th>
  // Cierre del JSX.
  )
// Cierre de SortableHeader.
}

// Calcula las clases CSS de una fila; devuelve undefined si no lleva ninguna.
function rowClassName(id: string, selectedId: string | null, highlightIds: string[]): string | undefined {
  // Lista de clases que aplican.
  const classes = [id === selectedId && 'is-selected', highlightIds.includes(id) && 'is-recent'].filter(Boolean)
  // Las une con espacios o no pone atributo.
  return classes.length > 0 ? classes.join(' ') : undefined
// Cierre de rowClassName.
}

// Componente de presentación: recibe datos y devuelve marcado, sin pedir nada al servidor.
export function OrdersTable({ orders, sortBy, sortDir, onSort, selectedId, onSelect, highlightIds }: OrdersTableProps) {
  // Props comunes a los encabezados ordenables; el operador `...` las reparte después.
  const sortProps = { sortBy, sortDir, onSort }

  // JSX: parece HTML, pero cada etiqueta se convierte en una llamada a React.
  return (
    // Tabla HTML semántica; `className` reemplaza a `class` porque esto es JavaScript.
    <table className="orders-table">
      {/* Encabezado de la tabla. */}
      <thead>
        {/* Fila de títulos de columna. */}
        <tr>
          {/* El id no se ordena. */}
          <th scope="col">ID</th>
          {/* Columna ordenable por cliente. */}
          <SortableHeader label="Cliente" field="customer" {...sortProps} />
          {/* El estado se filtra, no se ordena. */}
          <th scope="col">Estado</th>
          {/* Columna ordenable por total, alineada a la derecha. */}
          <SortableHeader label="Total" field="total" className="numeric" {...sortProps} />
          {/* Columna ordenable por hora. */}
          <SortableHeader label="Hora" field="createdAt" {...sortProps} />
        {/* Cierre de la fila de títulos. */}
        </tr>
      {/* Cierre del encabezado. */}
      </thead>
      {/* Cuerpo de la tabla con una fila por pedido. */}
      <tbody>
        {/* Si no hay resultados, una fila que ocupa todas las columnas. */}
        {orders.length === 0 && (
          // Fila del estado vacío.
          <tr>
            {/* `colSpan` une las cinco columnas. */}
            <td colSpan={5} className="empty">No hay pedidos con estos filtros.</td>
          {/* Cierre de la fila. */}
          </tr>
        // Cierre del bloque condicional.
        )}
        {/* `map` transforma cada pedido en una fila; es el «for» de JSX. */}
        {orders.map((order) => (
          // `key` le dice a React qué fila es cuál cuando la lista cambie; usa un id estable, no el índice.
          // Clases según si la fila está abierta en el detalle o acaba de cambiar; `aria-current` anuncia la abierta.
          <tr key={order.id} className={rowClassName(order.id, selectedId, highlightIds)} aria-current={order.id === selectedId ? 'true' : undefined}>
            {/* El id es un botón que abre el detalle; así funciona también con el teclado. */}
            <td><button type="button" className="link-button" onClick={() => onSelect(order.id)}>{order.id}</button></td>
            {/* Nombre del cliente. */}
            <td>{order.customer}</td>
            {/* Estado con su etiqueta de color; le pasamos la prop `status`. */}
            <td><StatusBadge status={order.status} /></td>
            {/* Total formateado como dinero. */}
            <td className="numeric">{formatCurrency(order.total)}</td>
            {/* Hora de creación; `<time>` guarda además la fecha exacta en `dateTime`. */}
            <td><time dateTime={order.createdAt}>{formatTime(order.createdAt)}</time></td>
          {/* Cierre de la fila. */}
          </tr>
        // Cierre del map.
        ))}
      {/* Cierre del cuerpo. */}
      </tbody>
    {/* Cierre de la tabla. */}
    </table>
  // Cierre del JSX devuelto.
  )
// Cierre de OrdersTable.
}
