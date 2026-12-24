// Tipos del pedido, su estado y la página.
import type { Order, OrderStatus, Page } from './order.js';
// Tipo de los parámetros de la lista ya validados.
import type { ListOrdersQuery } from './orders.schemas.js';

// Datos para crear un pedido; el id, el estado y la fecha los pone el repositorio.
export type NewOrder = {
  // Nombre del cliente.
  customer: string;
  // Total en dólares.
  total: number;
// Cierre de NewOrder.
};

// Resultado de un cambio de estado; el repositorio decide de forma atómica, en una sola operación.
export type UpdateStatusResult =
  // Se aplicó (o ya tenía ese estado, y entonces `changed` es false).
  | { kind: 'updated'; order: Order; changed: boolean }
  // El pedido no existe.
  | { kind: 'not_found' }
  // El pedido ya está en un estado final y no se tocó.
  | { kind: 'final'; order: Order };

// Contrato del repositorio: qué puede pedir el servicio, sin decir cómo se guarda.
// Es una clase abstracta y no una interfaz porque Nest necesita algo que exista en tiempo de ejecución
// para usarlo como token de inyección: el servicio pide `OrdersRepository` y el módulo decide qué implementación entrega.
export abstract class OrdersRepository {
  // Una página de pedidos con filtros, orden y paginación.
  abstract findPage(query: ListOrdersQuery): Promise<Page<Order>>;
  // Un pedido por id, o undefined si no existe.
  abstract findById(id: string): Promise<Order | undefined>;
  // Pedidos que todavía no están en un estado final.
  abstract findOpen(): Promise<Order[]>;
  // Cambia el estado solo si el pedido no está en un estado final, comprobándolo y escribiendo a la vez.
  abstract updateStatus(id: string, status: OrderStatus): Promise<UpdateStatusResult>;
  // Crea un pedido pendiente y lo devuelve con su id.
  abstract create(input: NewOrder): Promise<Order>;
// Cierre de OrdersRepository.
}
