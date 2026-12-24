// Detalle de un pedido con los botones de cambio de estado que permite la API.

// Estado del error de la mutación.
import { useState } from 'react';
// Consulta y mutación.
import { useMutation, useQuery } from '@apollo/client/react';
// Id del pedido desde la URL.
import { Link, useParams } from 'react-router';
// Componentes.
import { ErrorMessage } from '../components/ErrorMessage';
import { StatusBadge } from '../components/StatusBadge';
// Operaciones tipadas y tipos.
import { ORDER_QUERY, UPDATE_ORDER_STATUS_MUTATION } from '../graphql/operations';
import type { OrderStatus } from '../gql/graphql';
// Utilidades.
import { toUiError, type UiError } from '../lib/errors';
import { formatCents } from '../lib/money';
import { STATUS_ACTION } from '../lib/order-status';

// Página de detalle.
export function OrderPage() {
  // :id de la ruta /pedidos/:id.
  const { id = '' } = useParams();
  // Consulta del pedido.
  const { data, loading, error } = useQuery(ORDER_QUERY, { variables: { id } });
  // Error de la última mutación.
  const [actionError, setActionError] = useState<UiError | null>(null);
  // Mutación de estado. No hace falta `update`: la respuesta trae Order { id status ... } y la caché actualiza esta página sola.
  const [updateStatus, { loading: updating }] = useMutation(UPDATE_ORDER_STATUS_MUTATION, {
    // Las listas filtradas por estado quedaron viejas: las borramos de la caché.
    update(cache) {
      // Borra todas las variantes de Query.orders.
      cache.evict({ fieldName: 'orders' });
      // Limpia lo que quedó suelto.
      cache.gc();
    },
  });

  // Cambia el estado.
  async function handleChange(status: OrderStatus) {
    // Limpiamos el error anterior.
    setActionError(null);
    // Ejecutamos la mutación.
    try {
      // Variables tipadas.
      await updateStatus({ variables: { input: { orderId: id, status } } });
    } catch (mutationError) {
      // Mostramos, por ejemplo, INVALID_STATUS_TRANSITION si otra pestaña ya lo cambió.
      setActionError(toUiError(mutationError));
    }
  }

  // Error de carga (incluye id con formato inválido).
  if (error) return <ErrorMessage error={toUiError(error)} />;
  // Cargando.
  if (loading && !data) return <p aria-live="polite">Cargando pedido…</p>;
  // La API devuelve null si el pedido no existe.
  if (!data?.order) {
    // Mensaje con enlace.
    return (
      <p>
        No encontramos ese pedido. <Link to="/pedidos">Ver todos</Link>
      </p>
    );
  }

  // Atajo.
  const order = data.order;
  // Marcado.
  return (
    // Sección.
    <section>
      {/* Volver. */}
      <Link to="/pedidos">← Pedidos</Link>
      {/* Título con estado. */}
      <h1>
        Pedido <StatusBadge status={order.status} />
      </h1>
      {/* Datos del cliente. */}
      <p>
        {order.customerName} · {order.customerEmail}
      </p>
      {/* Líneas. */}
      <table className="table">
        {/* Encabezados. */}
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        {/* Filas. */}
        <tbody>
          {order.items.map((item) => (
            // Una fila por línea.
            <tr key={item.id}>
              {/* Nombre: viene de OrderItem.product, que la API resuelve con DataLoader. */}
              <td>{item.product.name}</td>
              {/* Cantidad. */}
              <td>{item.quantity}</td>
              {/* Precio congelado. */}
              <td>{formatCents(item.unitPriceCents)}</td>
              {/* Subtotal calculado por la API. */}
              <td>{formatCents(item.subtotalCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Total. */}
      <p className="total">
        Total: <strong>{formatCents(order.totalCents)}</strong>
      </p>
      {/* Error de la acción. */}
      {actionError && <ErrorMessage error={actionError} />}
      {/* Botones: solo los estados que la API dice que son válidos (allowedTransitions). */}
      <div className="actions">
        {order.allowedTransitions.map((status) => (
          // Un botón por transición.
          <button key={status} type="button" className={status === 'CANCELLED' ? 'button danger' : 'button'} onClick={() => void handleChange(status)} disabled={updating}>
            {STATUS_ACTION[status]}
          </button>
        ))}
        {/* Estado final. */}
        {order.allowedTransitions.length === 0 && <p className="muted">Este pedido ya no admite cambios.</p>}
      </div>
    </section>
  );
}
