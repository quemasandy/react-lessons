// Estados de pedido y la máquina de estados que define qué cambios están permitidos.

// registerEnumType expone un enum de TypeScript como enum de GraphQL.
import { registerEnumType } from '@nestjs/graphql';
// Reutilizamos el enum que generó Prisma desde schema.prisma: una sola fuente de verdad.
import { OrderStatus } from '../generated/prisma/enums';

// Registramos el enum para que aparezca en schema.gql como `enum OrderStatus`.
registerEnumType(OrderStatus, {
  // Nombre del enum en GraphQL.
  name: 'OrderStatus',
  // Descripción visible en Apollo Sandbox.
  description: 'Estado del ciclo de vida de un pedido.',
}); // Cierra el bloque.

// Re-exportamos el enum para importarlo desde aquí.
export { OrderStatus };

// Transiciones válidas desde cada estado. Los estados finales no tienen salida.
export const ORDER_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  // Un pedido nuevo se confirma o se cancela.
  PENDING: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  // Uno confirmado se envía o todavía se puede cancelar.
  CONFIRMED: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  // Uno enviado solo puede entregarse.
  SHIPPED: [OrderStatus.DELIVERED],
  // Entregado: final.
  DELIVERED: [],
  // Cancelado: final.
  CANCELLED: [],
}; // Cierra el bloque.

// Devuelve los estados a los que se puede pasar desde `from`.
export function allowedTransitions(from: OrderStatus): readonly OrderStatus[] {
  // Consulta directa a la tabla de transiciones.
  return ORDER_TRANSITIONS[from];
} // Cierra el bloque.

// Indica si el cambio `from → to` está permitido.
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  // Está permitido si `to` aparece en la lista de `from`.
  return ORDER_TRANSITIONS[from].includes(to);
} // Cierra el bloque.
