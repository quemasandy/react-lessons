// Decorador de proveedor y excepciones HTTP 409 y 404 de Nest.
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
// Estados finales y tipos del pedido y de la página.
import { FINAL_STATUSES, type Order, type OrderStatus, type Page } from './order.js';
// Bus de eventos; importación de valor porque se inyecta.
import { OrdersEvents } from './orders.events.js';
// Contrato del repositorio; importación de valor porque Nest lo usa como token de inyección.
import { OrdersRepository, type NewOrder } from './orders.repository.js';
// Tipo de los parámetros de la lista ya validados.
import type { ListOrdersQuery } from './orders.schemas.js';

// Espera unos milisegundos para que el frontend pueda ver su estado de carga.
function simulateLatency(): Promise<void> {
  // Lee el retraso de la variable de entorno; 300 ms si no está definida.
  const ms = Number(process.env.SIMULATED_LATENCY_MS ?? 300);
  // Resuelve la promesa al terminar el temporizador.
  return new Promise((resolve) => setTimeout(resolve, ms));
// Cierre de simulateLatency.
}

// Servicio: reglas de negocio de pedidos, sin saber nada de HTTP, WebSocket ni de qué base de datos hay detrás.
@Injectable()
export class OrdersService {
  // Nest entrega el repositorio que eligió el módulo (memoria o PostgreSQL) y el bus de eventos.
  constructor(
    // Acceso a los datos.
    private readonly repository: OrdersRepository,
    // Canal donde se avisan los cambios.
    private readonly events: OrdersEvents,
  // Cierre del constructor.
  ) {}

  // Lista pedidos con filtros, orden y paginación.
  async findPage(query: ListOrdersQuery): Promise<Page<Order>> {
    // Simula la latencia de la red.
    await simulateLatency();
    // El repositorio sabe filtrar y paginar.
    return this.repository.findPage(query);
  // Cierre de findPage.
  }

  // Devuelve un pedido o lanza un 404 si no existe.
  async findOne(id: string): Promise<Order> {
    // Simula la latencia de la red.
    await simulateLatency();
    // Busca el pedido.
    const order = await this.repository.findById(id);
    // Si no existe, Nest convierte esta excepción en una respuesta 404.
    if (!order) throw new NotFoundException(`No existe el pedido ${id}`);
    // Devuelve el pedido encontrado.
    return order;
  // Cierre de findOne.
  }

  // Cambia el estado de un pedido respetando la regla de estados finales.
  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    // Simula la latencia de la red.
    await simulateLatency();
    // Busca el pedido.
    const order = await this.repository.findById(id);
    // 404 si no existe.
    if (!order) throw new NotFoundException(`No existe el pedido ${id}`);
    // Un pedido entregado o cancelado no puede pasar a otro estado: 409 Conflict.
    if (FINAL_STATUSES.includes(order.status) && order.status !== status) {
      // El mensaje llega al cliente en el campo `message` del cuerpo de error.
      throw new ConflictException(`El pedido ${id} ya está ${order.status} y no se puede cambiar`);
    // Cierre del if.
    }
    // Si el estado no cambia, no hay nada que guardar ni avisar.
    if (order.status === status) return order;
    // Guarda el estado nuevo.
    const updated = await this.repository.updateStatus(id, status);
    // Pudo borrarse entre la lectura y la escritura.
    if (!updated) throw new NotFoundException(`No existe el pedido ${id}`);
    // Avisa del cambio; el gateway lo reenviará a los navegadores.
    this.events.publish({ type: 'order.updated', order: updated });
    // Devuelve el pedido actualizado.
    return updated;
  // Cierre de updateStatus.
  }

  // Crea un pedido pendiente.
  async create(input: NewOrder): Promise<Order> {
    // El repositorio asigna id, estado y fecha.
    const order = await this.repository.create(input);
    // Avisa de que hay un pedido nuevo.
    this.events.publish({ type: 'order.created', order });
    // Devuelve el pedido creado.
    return order;
  // Cierre de create.
  }
// Cierre de OrdersService.
}
