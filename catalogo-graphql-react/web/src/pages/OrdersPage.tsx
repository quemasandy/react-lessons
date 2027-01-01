// Lista de pedidos con filtro por estado.

// useQuery para la lista.
import { useQuery } from '@apollo/client/react';
// Enlaces y parámetros de la URL.
import { Link, useSearchParams } from 'react-router';
// Componentes.
import { ErrorMessage } from '../components/ErrorMessage';
import { StatusBadge } from '../components/StatusBadge'; // Importa StatusBadge.
// Consulta tipada y tipos.
import { ORDERS_QUERY } from '../graphql/operations';
import type { OrderStatus } from '../gql/graphql'; // Importa OrderStatus.
// Utilidades.
import { toUiError } from '../lib/errors';
import { formatCents } from '../lib/money'; // Importa formatCents.
import { STATUS_LABEL } from '../lib/order-status'; // Importa STATUS_LABEL.

// Estados en el orden del ciclo de vida.
const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

// Página de pedidos.
export function OrdersPage() {
  // Filtro en la URL (?estado=PENDING).
  const [params, setParams] = useSearchParams();
  // Estado elegido o null.
  const status = (params.get('estado') as OrderStatus | null) ?? null;
  // Consulta; fetchPolicy cache-and-network muestra la caché y la refresca con la red.
  const { data, loading, error, refetch } = useQuery(ORDERS_QUERY, { variables: { status }, fetchPolicy: 'cache-and-network' });

  // Marcado.
  return (
    // Sección.
    <section>
      {/* Título. */}
      <h1>Pedidos</h1>
      {/* Filtro. */}
      <label>
        {/* Texto. */}
        Estado
        {/* Desplegable que escribe en la URL. */}
        <select value={status ?? ''} onChange={(event) => setParams(event.target.value ? { estado: event.target.value } : {})}>
          {/* Sin filtro. */}
          <option value="">Todos</option>
          {/* Una opción por estado. */}
          {STATUSES.map((value) => (
            // Opción del desplegable.
            <option key={value} value={value}>
              {/* Muestra el valor en pantalla. */}
              {STATUS_LABEL[value]}
            {/* Cierra <option>. */}
            </option>
          // Cierra el bloque.
          ))}
        {/* Cierra <select>. */}
        </select>
      {/* Cierra <label>. */}
      </label>
      {/* Error. */}
      {error && <ErrorMessage error={toUiError(error)} onRetry={() => void refetch()} />}
      {/* Carga inicial. */}
      {loading && !data && <p aria-live="polite">Cargando pedidos…</p>}
      {/* Sin pedidos. */}
      {data && data.orders.length === 0 && <p>Todavía no hay pedidos con ese estado.</p>}
      {/* Lista. */}
      <ul className="order-list">
        {/* Recorre la lista y pinta un elemento por cada valor. */}
        {data?.orders.map((order) => (
          // Un elemento por pedido.
          <li key={order.id}>
            {/* Enlace al detalle. */}
            <Link to={`/pedidos/${order.id}`}>
              {/* Cliente y fecha. */}
              <span>
                {/* Muestra el valor en pantalla. */}
                {order.customerName} · {new Date(order.createdAt).toLocaleString('es-EC')}
              {/* Cierra <span>. */}
              </span>
              {/* Total. */}
              <strong>{formatCents(order.totalCents)}</strong>
              {/* Estado. */}
              <StatusBadge status={order.status} />
            {/* Cierra <Link>. */}
            </Link>
          {/* Cierra <li>. */}
          </li>
        // Cierra el bloque.
        ))}
      {/* Cierra <ul>. */}
      </ul>
    {/* Cierra <section>. */}
    </section>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
