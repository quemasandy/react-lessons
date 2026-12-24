// Estados finales y tipos.
import { FINAL_STATUSES, type Order, type OrderStatus, type Page } from './order.js';
// Contrato que se implementa y tipo de los datos nuevos.
import { OrdersRepository, type NewOrder, type UpdateStatusResult } from './orders.repository.js';
// Tipo de los parámetros de la lista.
import type { ListOrdersQuery } from './orders.schemas.js';
// Datos iniciales falsos.
import { createSeedOrders } from './orders.seed.js';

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

// Implementación en memoria: un Map que vive mientras el proceso vive.
// Se usa cuando no hay DATABASE_URL y en las pruebas, que así no necesitan PostgreSQL.
export class InMemoryOrdersRepository extends OrdersRepository {
  // Pedidos indexados por id para buscarlos rápido.
  private readonly orders = new Map<string, Order>(
    // Convierte la lista inicial en pares [id, pedido].
    createSeedOrders().map((order) => [order.id, order]),
  // Cierre del Map.
  );

  // Filtra, ordena y pagina en JavaScript; PrismaOrdersRepository hace lo mismo en SQL.
  async findPage(query: ListOrdersQuery): Promise<Page<Order>> {
    // Texto de búsqueda en minúsculas para comparar sin distinguir mayúsculas.
    const search = query.q?.toLowerCase();
    // Aplica los filtros.
    const filtered = [...this.orders.values()].filter(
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
    // Ordena; el id desempata para que el orden sea estable entre páginas.
    filtered.sort((a, b) => direction * (compareBy(query.sortBy, a, b) || a.id.localeCompare(b.id)));
    // Posición del primer elemento de la página.
    const start = (query.page - 1) * query.pageSize;
    // Devuelve la página y los datos para navegar.
    return {
      // Recorta la página.
      items: filtered.slice(start, start + query.pageSize),
      // Total filtrado.
      total: filtered.length,
      // Página pedida.
      page: query.page,
      // Tamaño de página.
      pageSize: query.pageSize,
      // Páginas totales, al menos una.
      pageCount: Math.max(1, Math.ceil(filtered.length / query.pageSize)),
    // Cierre del objeto.
    };
  // Cierre de findPage.
  }

  // Lectura directa del Map.
  async findById(id: string): Promise<Order | undefined> {
    // Devuelve el pedido o undefined.
    return this.orders.get(id);
  // Cierre de findById.
  }

  // Pedidos que pueden avanzar.
  async findOpen(): Promise<Order[]> {
    // Filtra los que no están en un estado final.
    return [...this.orders.values()].filter((order) => !FINAL_STATUSES.includes(order.status));
  // Cierre de findOpen.
  }

  // Comprueba y escribe sin ningún `await` en medio: en JavaScript nada puede intercalarse entre las dos cosas.
  async updateStatus(id: string, status: OrderStatus): Promise<UpdateStatusResult> {
    // Busca el pedido actual.
    const current = this.orders.get(id);
    // Si no existe, no hay nada que actualizar.
    if (!current) return { kind: 'not_found' };
    // Mismo estado: nada que cambiar.
    if (current.status === status) return { kind: 'updated', order: current, changed: false };
    // Un pedido final no cambia.
    if (FINAL_STATUSES.includes(current.status)) return { kind: 'final', order: current };
    // Copia con el estado nuevo; el objeto anterior no se modifica.
    const updated = { ...current, status };
    // Guarda la copia.
    this.orders.set(id, updated);
    // Devuelve lo guardado.
    return { kind: 'updated', order: updated, changed: true };
  // Cierre de updateStatus.
  }

  // Crea un pedido con el siguiente número libre.
  async create(input: NewOrder): Promise<Order> {
    // Números actuales extraídos de «PED-1234».
    const numbers = [...this.orders.keys()].map((id) => Number(id.replace('PED-', '')));
    // Pedido nuevo.
    const order: Order = {
      // El siguiente es el máximo más uno.
      id: `PED-${Math.max(1000, ...numbers) + 1}`,
      // Cliente recibido.
      customer: input.customer,
      // Todo pedido empieza pendiente.
      status: 'pendiente',
      // Total recibido.
      total: input.total,
      // Hora actual.
      createdAt: new Date().toISOString(),
    // Cierre del pedido.
    };
    // Lo guarda.
    this.orders.set(order.id, order);
    // Lo devuelve.
    return order;
  // Cierre de create.
  }
// Cierre de InMemoryOrdersRepository.
}
