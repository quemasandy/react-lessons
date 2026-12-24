// Ciclo de vida para cerrar la conexión al apagar.
import type { OnModuleDestroy } from '@nestjs/common';
// Adaptador que conecta Prisma con el driver `pg` de PostgreSQL.
import { PrismaPg } from '@prisma/adapter-pg';
// Cliente generado a partir de prisma/schema.prisma y tipos de sus filas y filtros.
import { PrismaClient, type Order as OrderRow, type Prisma } from '../generated/prisma/client.js';
// Estados finales y tipos de la API.
import { FINAL_STATUSES, type Order, type OrderStatus, type Page } from './order.js';
// Contrato que se implementa y tipo de los datos nuevos.
import { OrdersRepository, type NewOrder } from './orders.repository.js';
// Tipo de los parámetros de la lista.
import type { ListOrdersQuery } from './orders.schemas.js';

// Convierte una fila de la base en el pedido que devuelve la API.
function toOrder(row: OrderRow): Order {
  // Mapeo campo a campo: la API no expone la forma de la tabla.
  return {
    // El número 1001 se muestra como «PED-1001».
    id: `PED-${row.number}`,
    // Cliente tal cual.
    customer: row.customer,
    // El enum de Prisma tiene los mismos textos que el de la API.
    status: row.status,
    // NUMERIC llega como Decimal (exacto); para el JSON se convierte a número.
    total: row.total.toNumber(),
    // Date a texto ISO.
    createdAt: row.createdAt.toISOString(),
  // Cierre del objeto.
  };
// Cierre de toOrder.
}

// Convierte «PED-1001» en 1001; devuelve null si el texto no tiene esa forma.
function toNumber(id: string): number | null {
  // Acepta «PED-» seguido solo de dígitos.
  const match = /^PED-(\d+)$/.exec(id);
  // Número o null.
  return match ? Number(match[1]) : null;
// Cierre de toNumber.
}

// Implementación con PostgreSQL: filtros, orden y paginación ocurren en SQL, no en JavaScript.
export class PrismaOrdersRepository extends OrdersRepository implements OnModuleDestroy {
  // Un solo cliente para toda la aplicación: cada cliente abre su propio grupo de conexiones.
  private readonly prisma: PrismaClient;

  // Recibe la URL de conexión.
  constructor(connectionString: string) {
    // Constructor de la clase abstracta.
    super();
    // Crea el cliente con el adaptador de `pg`, obligatorio en Prisma 7.
    this.prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  // Cierre del constructor.
  }

  // Nest llama a este método al apagar la aplicación.
  async onModuleDestroy(): Promise<void> {
    // Cierra las conexiones abiertas.
    await this.prisma.$disconnect();
  // Cierre de onModuleDestroy.
  }

  // Página de pedidos: WHERE, ORDER BY, OFFSET y LIMIT en una sola ida a la base, más un COUNT.
  async findPage(query: ListOrdersQuery): Promise<Page<Order>> {
    // Número de pedido si la búsqueda es «PED-1001» o «1001».
    const searchNumber = query.q ? Number(query.q.replace(/^PED-/i, '')) : NaN;
    // Condiciones del WHERE, tipadas por Prisma.
    const where: Prisma.OrderWhereInput = {
      // Filtro por estado si viene.
      ...(query.status && { status: query.status }),
      // Búsqueda por cliente (sin distinguir mayúsculas) o por número exacto.
      ...(query.q && {
        // Cualquiera de las dos condiciones.
        OR: [
          // ILIKE '%texto%' en PostgreSQL.
          { customer: { contains: query.q, mode: 'insensitive' } },
          // Número exacto, solo si la búsqueda es un número entero.
          ...(Number.isInteger(searchNumber) ? [{ number: searchNumber }] : []),
        // Cierre del OR.
        ],
      // Cierre de la búsqueda.
      }),
    // Cierre del WHERE.
    };
    // `$transaction` con una lista ejecuta las dos consultas juntas y devuelve ambos resultados.
    const [rows, total] = await this.prisma.$transaction([
      // Filas de la página; el número desempata para que el orden sea estable.
      this.prisma.order.findMany({
        // Filtros.
        where,
        // Orden principal y desempate.
        orderBy: [{ [query.sortBy]: query.sortDir }, { number: query.sortDir }],
        // Filas que se saltan (OFFSET).
        skip: (query.page - 1) * query.pageSize,
        // Filas que se devuelven (LIMIT).
        take: query.pageSize,
      // Cierre de findMany.
      }),
      // Total de filas que cumplen el filtro.
      this.prisma.order.count({ where }),
    // Cierre de la transacción.
    ]);
    // Respuesta con la misma forma que la versión en memoria.
    return {
      // Filas convertidas a pedidos de la API.
      items: rows.map(toOrder),
      // Total filtrado.
      total,
      // Página pedida.
      page: query.page,
      // Tamaño de página.
      pageSize: query.pageSize,
      // Páginas totales, al menos una.
      pageCount: Math.max(1, Math.ceil(total / query.pageSize)),
    // Cierre del objeto.
    };
  // Cierre de findPage.
  }

  // Un pedido por id.
  async findById(id: string): Promise<Order | undefined> {
    // Traduce el id a número.
    const number = toNumber(id);
    // Un id con otra forma no existe.
    if (number === null) return undefined;
    // SELECT por clave primaria.
    const row = await this.prisma.order.findUnique({ where: { number } });
    // Pedido o undefined.
    return row ? toOrder(row) : undefined;
  // Cierre de findById.
  }

  // Pedidos que no están en un estado final.
  async findOpen(): Promise<Order[]> {
    // WHERE status NOT IN ('entregado', 'cancelado').
    const rows = await this.prisma.order.findMany({ where: { status: { notIn: [...FINAL_STATUSES] } } });
    // Filas a pedidos.
    return rows.map(toOrder);
  // Cierre de findOpen.
  }

  // Cambia el estado con un UPDATE.
  async updateStatus(id: string, status: OrderStatus): Promise<Order | undefined> {
    // Traduce el id a número.
    const number = toNumber(id);
    // Un id con otra forma no existe.
    if (number === null) return undefined;
    // `updateMany` no lanza error si no hay fila: devuelve cuántas cambió.
    const { count } = await this.prisma.order.updateMany({ where: { number }, data: { status } });
    // Sin filas afectadas, el pedido no existe.
    if (count === 0) return undefined;
    // Lee el pedido actualizado.
    return this.findById(id);
  // Cierre de updateStatus.
  }

  // INSERT de un pedido nuevo; la base pone el número y la fecha.
  async create(input: NewOrder): Promise<Order> {
    // Inserta y devuelve la fila creada.
    const row = await this.prisma.order.create({ data: { customer: input.customer, total: input.total } });
    // Fila a pedido.
    return toOrder(row);
  // Cierre de create.
  }
// Cierre de PrismaOrdersRepository.
}
