// Utilidades de formato compartidas por toda la aplicación.
import { formatCurrency, formatTime } from '../../shared/format'
// Componente que pinta el estado con color.
import { StatusBadge } from './StatusBadge'
// Tipo del pedido.
import type { Order } from './types'

// Props de la tabla: solo recibe datos ya cargados y no sabe de dónde vienen.
type OrdersTableProps = {
  // Pedidos que se van a mostrar.
  orders: Order[]
// Cierre del tipo de props.
}

// Componente de presentación: recibe datos y devuelve marcado, sin pedir nada al servidor.
export function OrdersTable({ orders }: OrdersTableProps) {
  // Si no hay pedidos mostramos un mensaje en lugar de una tabla vacía.
  if (orders.length === 0) {
    // Retorno temprano con el estado vacío.
    return <p className="empty">No hay pedidos todavía.</p>
  // Cierre del if.
  }

  // JSX: parece HTML, pero cada etiqueta se convierte en una llamada a React.
  return (
    // Tabla HTML semántica; `className` reemplaza a `class` porque esto es JavaScript.
    <table className="orders-table">
      {/* Encabezado de la tabla. */}
      <thead>
        {/* Fila de títulos de columna. */}
        <tr>
          {/* `scope="col"` ayuda a los lectores de pantalla a asociar celdas y títulos. */}
          <th scope="col">ID</th>
          {/* Columna del cliente. */}
          <th scope="col">Cliente</th>
          {/* Columna del estado. */}
          <th scope="col">Estado</th>
          {/* Columna del total, alineada a la derecha por ser un número. */}
          <th scope="col" className="numeric">Total</th>
          {/* Columna de la hora. */}
          <th scope="col">Hora</th>
        {/* Cierre de la fila de títulos. */}
        </tr>
      {/* Cierre del encabezado. */}
      </thead>
      {/* Cuerpo de la tabla con una fila por pedido. */}
      <tbody>
        {/* `map` transforma cada pedido en una fila; es el «for» de JSX. */}
        {orders.map((order) => (
          // `key` le dice a React qué fila es cuál cuando la lista cambie; usa un id estable, no el índice.
          <tr key={order.id}>
            {/* Identificador del pedido. */}
            <td>{order.id}</td>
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
