// Utilidades de formato.
import { formatCurrency, formatTime } from '../../shared/format'
// Etiqueta de estado.
import { StatusBadge } from './StatusBadge'
// Lista de estados, estados finales y tipo de estado.
import { FINAL_STATUSES, ORDER_STATUSES, type OrderStatus } from './types'
// Lectura del pedido.
import { useOrder } from './useOrder'
// Mutación del estado.
import { useUpdateOrderStatus } from './useUpdateOrderStatus'

// Props del panel de detalle.
type OrderDetailProps = {
  // Pedido que se muestra.
  orderId: string
  // Cierra el panel.
  onClose: () => void
// Cierre del tipo de props.
}

// Panel lateral con los datos de un pedido y botones para cambiar su estado.
export function OrderDetail({ orderId, onClose }: OrderDetailProps) {
  // Lectura del pedido; puede venir provisionalmente de la lista.
  const { data: order, isPending, isError, error } = useOrder(orderId)
  // Mutación; `mutate` la dispara y `isPending` dice si hay una en curso.
  const updateStatus = useUpdateOrderStatus()

  // Al pulsar un estado, dispara la mutación con el id y el estado nuevo.
  function handleChange(status: OrderStatus) {
    // `mutate` no devuelve promesa; los resultados llegan a la caché y a `updateStatus.error`.
    updateStatus.mutate({ id: orderId, status })
  // Cierre de handleChange.
  }

  // Marcado del panel.
  return (
    // `<aside>` marca contenido complementario a la tabla.
    <aside className="detail" aria-labelledby="detail-title">
      {/* Cabecera del panel. */}
      <div className="detail__header">
        {/* Título con el id; `id` permite que el aside lo use como nombre. */}
        <h2 id="detail-title">Pedido {orderId}</h2>
        {/* Botón que cierra el panel; el texto visible es una «×». */}
        <button type="button" className="detail__close" onClick={onClose} aria-label="Cerrar detalle">×</button>
      {/* Cierre de la cabecera. */}
      </div>
      {/* Sin datos todavía. */}
      {isPending && <p role="status">Cargando pedido…</p>}
      {/* Error al leer. */}
      {isError && <p role="alert" className="error">{error.message}</p>}
      {/* Con datos. */}
      {order && (
        // Fragmento.
        <>
          {/* Lista de descripción: pares término-valor. */}
          <dl className="detail__fields">
            {/* Término. */}
            <dt>Cliente</dt>
            {/* Valor. */}
            <dd>{order.customer}</dd>
            {/* Término. */}
            <dt>Estado</dt>
            {/* Valor con la etiqueta de color. */}
            <dd><StatusBadge status={order.status} /></dd>
            {/* Término. */}
            <dt>Total</dt>
            {/* Valor. */}
            <dd>{formatCurrency(order.total)}</dd>
            {/* Término. */}
            <dt>Hora</dt>
            {/* Valor. */}
            <dd><time dateTime={order.createdAt}>{formatTime(order.createdAt)}</time></dd>
          {/* Cierre de la lista. */}
          </dl>
          {/* Grupo de botones de cambio de estado. */}
          <fieldset className="detail__actions" disabled={updateStatus.isPending}>
            {/* Título del grupo. */}
            <legend>Cambiar estado</legend>
            {/* Un botón por estado. */}
            {ORDER_STATUSES.map((status) => (
              // El estado actual queda desactivado.
              <button key={status} type="button" onClick={() => handleChange(status)} disabled={status === order.status}>{status}</button>
            // Cierre del map.
            ))}
          {/* Cierre del grupo. */}
          </fieldset>
          {/* Aviso de la regla; los botones siguen activos para que veas cómo se deshace un cambio rechazado. */}
          {FINAL_STATUSES.includes(order.status) && <p className="detail__hint">Este pedido está {order.status}: la API rechazará otro cambio.</p>}
          {/* Mientras la petición viaja, el cambio ya se ve en la tabla. */}
          {updateStatus.isPending && <p role="status" className="detail__hint">Guardando…</p>}
          {/* Si la API rechazó el cambio, se deshizo y aquí se explica por qué. */}
          {updateStatus.isError && <p role="alert" className="error">No se guardó: {updateStatus.error.message}</p>}
        {/* Cierre del fragmento. */}
        </>
      // Cierre del bloque condicional.
      )}
    {/* Cierre del panel. */}
    </aside>
  // Cierre del JSX.
  )
// Cierre de OrderDetail.
}
