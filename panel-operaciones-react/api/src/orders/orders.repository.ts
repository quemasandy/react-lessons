// Decorador que registra la clase en el contenedor de inyección de dependencias.
import { Injectable } from '@nestjs/common';
// Tipo del pedido.
import type { Order } from './order.js';
// Datos iniciales falsos.
import { createSeedOrders } from './orders.seed.js';

// Repositorio en memoria: guarda los pedidos en un Map mientras el proceso vive.
// Cuando haya base de datos, solo cambia esta clase; el servicio y el controlador siguen igual.
@Injectable()
export class OrdersRepository {
  // Pedidos indexados por id para buscarlos rápido.
  private readonly orders = new Map<string, Order>(
    // Convierte la lista inicial en pares [id, pedido].
    createSeedOrders().map((order) => [order.id, order]),
  // Cierre del Map.
  );

  // Devuelve todos los pedidos, del más reciente al más antiguo.
  findAll(): Order[] {
    // Copia los valores del Map a un arreglo y los ordena por fecha descendente.
    return [...this.orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Cierre de findAll.
  }

  // Busca un pedido por id; devuelve undefined si no existe.
  findById(id: string): Order | undefined {
    // Lectura directa del Map.
    return this.orders.get(id);
  // Cierre de findById.
  }

  // Calcula el siguiente id a partir del número más alto que existe.
  nextId(): string {
    // Extrae el número de cada id «PED-1234».
    const numbers = [...this.orders.keys()].map((id) => Number(id.replace('PED-', '')));
    // El siguiente es el máximo más uno; 1001 si no hay ninguno.
    return `PED-${Math.max(1000, ...numbers) + 1}`;
  // Cierre de nextId.
  }

  // Guarda un pedido nuevo o reemplaza uno existente con el mismo id.
  save(order: Order): Order {
    // Escribe en el Map.
    this.orders.set(order.id, order);
    // Devuelve lo guardado, como haría un ORM.
    return order;
  // Cierre de save.
  }
// Cierre de OrdersRepository.
}
