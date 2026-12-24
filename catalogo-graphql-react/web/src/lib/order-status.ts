// Textos en español para cada estado de pedido.

// Tipo generado por codegen a partir del enum de la API.
import type { OrderStatus } from '../gql/graphql';

// Etiqueta visible de cada estado.
export const STATUS_LABEL: Record<OrderStatus, string> = {
  // Recién creado.
  PENDING: 'Pendiente',
  // Aceptado.
  CONFIRMED: 'Confirmado',
  // En camino.
  SHIPPED: 'Enviado',
  // Recibido.
  DELIVERED: 'Entregado',
  // Anulado.
  CANCELLED: 'Cancelado',
}; // Cierra el bloque.

// Texto del botón que lleva a cada estado.
export const STATUS_ACTION: Record<OrderStatus, string> = {
  // No hay botón para volver a pendiente, pero el tipo pide todas las claves.
  PENDING: 'Marcar pendiente',
  // Confirmar.
  CONFIRMED: 'Confirmar pedido',
  // Enviar.
  SHIPPED: 'Marcar como enviado',
  // Entregar.
  DELIVERED: 'Marcar como entregado',
  // Cancelar.
  CANCELLED: 'Cancelar pedido',
}; // Cierra el bloque.
