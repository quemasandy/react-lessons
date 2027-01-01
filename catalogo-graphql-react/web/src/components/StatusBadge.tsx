// Etiqueta de color con el estado del pedido.

// Tipo del estado.
import type { OrderStatus } from '../gql/graphql';
// Textos.
import { STATUS_LABEL } from '../lib/order-status';

// Componente.
export function StatusBadge({ status }: { status: OrderStatus }) {
  // La clase CSS cambia el color según el estado.
  return <span className={`status status-${status.toLowerCase()}`}>{STATUS_LABEL[status]}</span>;
} // Cierra el bloque.
