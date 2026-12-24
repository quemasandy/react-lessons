// Detalle de un pedido con los botones de cambio de estado que permite la API.

// Estado del error de la mutación.
import { useState } from 'react';
// Consulta y mutación.
import { useMutation, useQuery } from '@apollo/client/react';
// Id del pedido desde la URL.
import { Link, useParams } from 'react-router';
// Componentes.
import { ErrorMessage } from '../components/ErrorMessage';
import { StatusBadge } from '../components/StatusBadge'; // Importa StatusBadge.
// Operaciones tipadas y tipos.
import { ORDER_QUERY, UPDATE_ORDER_STATUS_MUTATION } from '../graphql/operations';
import type { OrderStatus } from '../gql/graphql'; // Importa OrderStatus.
// Utilidades.
import { toUiError, type UiError } from '../lib/errors';
import { formatCents } from '../lib/money'; // Importa formatCents.
import { STATUS_ACTION } from '../lib/order-status'; // Importa STATUS_ACTION.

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
    // Las listas filtradas por estado y las páginas del catálogo quedaron viejas: las borramos de la caché.
    update(cache) {
      // Borra todas las variantes de Query.orders.
      cache.evict({ fieldName: 'orders' });
      // Lo mismo con las páginas del catálogo: un producto pudo agotarse (o volver, al cancelar) y cambiar
      // qué productos entran en un filtro como «Solo con stock» y el total. Se volverán a pedir al visitarlas.
      cache.evict({ fieldName: 'products' });
      // Limpia lo que quedó suelto.
      cache.gc();
    }, // Cierra el bloque.
  }); // Cierra el bloque.

  // Cambia el estado.
  async function handleChange(status: OrderStatus) {
    // Limpiamos el error anterior.
    setActionError(null);
    // Ejecutamos la mutación.
    try {
      // Variables tipadas.
      await updateStatus({ variables: { input: { orderId: id, status } } });
    } catch (mutationError) { // Si algo falla, se ejecuta este bloque.
      // Mostramos, por ejemplo, INVALID_STATUS_TRANSITION si otra pestaña ya lo cambió.
      setActionError(toUiError(mutationError));
    } // Cierra el bloque.
  } // Cierra el bloque.

  // Error de carga (incluye id con formato inválido).
  if (error) return <ErrorMessage error={toUiError(error)} />;
  // Cargando.
  if (loading && !data) return <p aria-live="polite">Cargando pedido…</p>;
  // La API devuelve null si el pedido no existe.
  if (!data?.order) {
    // Mensaje con enlace.
    return (
      // Párrafo de texto.
      <p>
        {/* Texto y enlace a la lista de pedidos. */}
        No encontramos ese pedido. <Link to="/pedidos">Ver todos</Link>
      {/* Cierra <p>. */}
      </p>
    // Cierra el paréntesis.
    );
  } // Cierra el bloque.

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
        {/* Texto «Pedido» seguido de la etiqueta de estado. */}
        Pedido <StatusBadge status={order.status} />
      {/* Cierra <h>. */}
      </h1>
      {/* Datos del cliente. */}
      <p>
        {/* Muestra el valor en pantalla. */}
        {order.customerName} · {order.customerEmail}
      {/* Cierra <p>. */}
      </p>
      {/* Líneas. */}
      <table className="table">
        {/* Encabezados. */}
        <thead>
          {/* Fila de la tabla. */}
          <tr>
            {/* Celda de encabezado. */}
            <th>Producto</th>
            {/* Celda de encabezado. */}
            <th>Cantidad</th>
            {/* Celda de encabezado. */}
            <th>Precio</th>
            {/* Celda de encabezado. */}
            <th>Subtotal</th>
          {/* Cierra <tr>. */}
          </tr>
        {/* Cierra <thead>. */}
        </thead>
        {/* Filas. */}
        <tbody>
          {/* Recorre la lista y pinta un elemento por cada valor. */}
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
            {/* Cierra <tr>. */}
            </tr>
          // Cierra el bloque.
          ))}
        {/* Cierra <tbody>. */}
        </tbody>
      {/* Cierra <table>. */}
      </table>
      {/* Total. */}
      <p className="total">
        {/* Texto visible. */}
        Total: <strong>{formatCents(order.totalCents)}</strong>
      {/* Cierra <p>. */}
      </p>
      {/* Error de la acción. */}
      {actionError && <ErrorMessage error={actionError} />}
      {/* Botones: solo los estados que la API dice que son válidos (allowedTransitions). */}
      <div className="actions">
        {/* Recorre la lista y pinta un elemento por cada valor. */}
        {order.allowedTransitions.map((status) => (
          // Un botón por transición.
          <button key={status} type="button" className={status === 'CANCELLED' ? 'button danger' : 'button'} onClick={() => void handleChange(status)} disabled={updating}>
            {/* Muestra el valor en pantalla. */}
            {STATUS_ACTION[status]}
          {/* Cierra <button>. */}
          </button>
        // Cierra el bloque.
        ))}
        {/* Estado final. */}
        {order.allowedTransitions.length === 0 && <p className="muted">Este pedido ya no admite cambios.</p>}
      {/* Cierra <div>. */}
      </div>
    {/* Cierra <section>. */}
    </section>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
