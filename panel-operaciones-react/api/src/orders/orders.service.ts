// Decorador de proveedor y excepciones HTTP 409 y 404 de Nest.
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
// Estados finales y tipos del pedido y de la página.
import { FINAL_STATUSES, type Order, type OrderStatus, type Page } from './order.js';
// Repositorio que se inyecta; importación de valor, no `import type`, porque Nest lo lee en tiempo de ejecución.
import { OrdersRepository } from './orders.repository.js';
// Bus de eventos; importación de valor porque se inyecta.
import { OrdersEvents } from './orders.events.js';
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

// Compara dos pedidos por la columna pedida; devuelve negativo, cero o positivo como espera `sort`.
function compareBy(field: ListOrdersQuery['sortBy'], a: Order, b: Order): number {
  // Los totales son números y se restan.
  if (field === 'total') return a.total - b.total;
  // Los clientes se comparan como texto en español, con tildes bien ordenadas.
  if (field === 'customer') return a.customer.localeCompare(b.customer, 'es');
  // Las fechas ISO se ordenan igual que su texto.
  return a.createdAt.localeCompare(b.createdAt);
// Cierre de compareBy.
}

// Servicio: reglas de negocio de pedidos, sin saber nada de HTTP.
@Injectable()
export class OrdersService {
  // Nest crea el repositorio y el bus de eventos y los pasa al constructor.
  constructor(
    // Acceso a los datos.
    private readonly repository: OrdersRepository,
    // Canal donde se avisan los cambios.
    private readonly events: OrdersEvents,
  // Cierre del constructor.
  ) {}

  // Lista pedidos con filtros, orden y paginación.
  async findPage(query: ListOrdersQuery): Promise<Page<Order>> {
    // Simula la latencia de una base de datos.
    await simulateLatency();
    // Texto de búsqueda en minúsculas para comparar sin distinguir mayúsculas.
    const search = query.q?.toLowerCase();
    // Aplica los filtros; con una base de datos esto sería un WHERE.
    const filtered = this.repository.findAll().filter(
      // Un pedido pasa si cumple el estado (cuando hay) y la búsqueda (cuando hay).
      (order) =>
        // Filtro por estado.
        (!query.status || order.status === query.status) &&
        // Búsqueda en id o cliente.
        (!search || order.id.toLowerCase().includes(search) || order.customer.toLowerCase().includes(search)),
    // Cierre del filter.
    );
    // Signo según la dirección: 1 ascendente, -1 descendente.
    const direction = query.sortDir === 'asc' ? 1 : -1;
    // Ordena una copia; el id desempata para que el orden sea estable entre páginas.
    const sorted = [...filtered].sort(
      // Compara por la columna y, si empatan, por id.
      (a, b) => direction * (compareBy(query.sortBy, a, b) || a.id.localeCompare(b.id)),
    // Cierre del sort.
    );
    // Calcula cuántas páginas hay; al menos una aunque esté vacía.
    const pageCount = Math.max(1, Math.ceil(sorted.length / query.pageSize));
    // Posición del primer elemento de la página; con una base de datos sería OFFSET.
    const start = (query.page - 1) * query.pageSize;
    // Devuelve la página y los datos para navegar.
    return {
      // Recorta la página; con una base de datos sería LIMIT.
      items: sorted.slice(start, start + query.pageSize),
      // Total filtrado.
      total: sorted.length,
      // Página pedida.
      page: query.page,
      // Tamaño de página.
      pageSize: query.pageSize,
      // Páginas totales.
      pageCount,
    // Cierre del objeto de respuesta.
    };
  // Cierre de findPage.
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

  // Cambia el estado de un pedido respetando la regla de estados finales.
  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    // Simula la latencia de una base de datos.
    await simulateLatency();
    // Busca el pedido.
    const order = this.repository.findById(id);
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
    // Guarda una copia con el estado nuevo; no se modifica el objeto original.
    const updated = this.repository.save({ ...order, status });
    // Avisa del cambio; el gateway lo reenviará a los navegadores.
    this.events.publish({ type: 'order.updated', order: updated });
    // Devuelve el pedido actualizado.
    return updated;
  // Cierre de updateStatus.
  }

  // Crea un pedido pendiente con la hora actual.
  async create(input: { customer: string; total: number }): Promise<Order> {
    // Arma el pedido nuevo.
    const order: Order = {
      // Siguiente id libre.
      id: this.repository.nextId(),
      // Cliente recibido.
      customer: input.customer,
      // Todo pedido empieza pendiente.
      status: 'pendiente',
      // Total recibido.
      total: input.total,
      // Hora actual en ISO 8601.
      createdAt: new Date().toISOString(),
    // Cierre del pedido.
    };
    // Lo guarda.
    this.repository.save(order);
    // Avisa de que hay un pedido nuevo.
    this.events.publish({ type: 'order.created', order });
    // Devuelve el pedido creado.
    return order;
  // Cierre de create.
  }
// Cierre de OrdersService.
}
