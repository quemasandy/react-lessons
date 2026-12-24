// Decorador de proveedor y excepción HTTP 404 de Nest.
import { Injectable, NotFoundException } from '@nestjs/common';
// Tipo del pedido.
import type { Order } from './order.js';
// Repositorio que se inyecta; importación de valor, no `import type`, porque Nest lo lee en tiempo de ejecución.
import { OrdersRepository } from './orders.repository.js';

// Espera unos milisegundos para que el frontend pueda ver su estado de carga.
function simulateLatency(): Promise<void> {
  // Lee el retraso de la variable de entorno; 300 ms si no está definida.
  const ms = Number(process.env.SIMULATED_LATENCY_MS ?? 300);
  // Resuelve la promesa al terminar el temporizador.
  return new Promise((resolve) => setTimeout(resolve, ms));
// Cierre de simulateLatency.
}

// Servicio: reglas de negocio de pedidos, sin saber nada de HTTP.
@Injectable()
export class OrdersService {
  // Nest crea el repositorio y lo pasa al constructor.
  constructor(private readonly repository: OrdersRepository) {}

  // Lista todos los pedidos.
  async findAll(): Promise<Order[]> {
    // Simula la latencia de una base de datos.
    await simulateLatency();
    // Delega la lectura al repositorio.
    return this.repository.findAll();
  // Cierre de findAll.
  }

  // Devuelve un pedido o lanza un 404 si no existe.
  async findOne(id: string): Promise<Order> {
    // Simula la latencia de una base de datos.
    await simulateLatency();
    // Busca el pedido.
    const order = this.repository.findById(id);
    // Si no existe, Nest convierte esta excepción en una respuesta 404.
    if (!order) throw new NotFoundException(`No existe el pedido ${id}`);
    // Devuelve el pedido encontrado.
    return order;
  // Cierre de findOne.
  }
// Cierre de OrdersService.
}
