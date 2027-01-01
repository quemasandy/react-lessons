// Lógica de pedidos: crear con reserva de stock y cambiar de estado, todo dentro de transacciones.

// Injectable para la inyección de dependencias.
import { Injectable } from '@nestjs/common';
// Errores de negocio.
import { BadUserInputError, InsufficientStockError, InvalidStatusTransitionError, NotFoundError, type StockShortage } from '../common/errors';
// Acceso a la base.
import { PrismaService } from '../prisma/prisma.service';
// Utilidad para juntar líneas repetidas.
import { mergeItems } from './merge-items';
// Entradas de las mutaciones.
import type { CreateOrderInput, UpdateOrderStatusInput } from './order.inputs';
// Estados y reglas de transición.
import { allowedTransitions, canTransition, OrderStatus } from './order-status';

// Siempre devolvemos el pedido con sus líneas, que es lo que pide el tipo Order.
const withItems = { items: { orderBy: { id: 'asc' } } } as const;

// Servicio de pedidos.
@Injectable()
export class OrdersService { // Declaración de la clase OrdersService.
  // Inyectamos Prisma.
  constructor(private readonly prisma: PrismaService) {}

  // Lista de pedidos, del más reciente al más antiguo.
  findMany(status?: OrderStatus | null, take = 20) {
    // Una consulta para los pedidos y otra para todas sus líneas (Prisma agrupa el include).
    return this.prisma.order.findMany({
      // Filtro opcional por estado.
      where: status ? { status } : {},
      // Más recientes primero.
      orderBy: { createdAt: 'desc' },
      // Límite de filas.
      take,
      // Incluimos las líneas.
      include: withItems,
    }); // Cierra el bloque.
  } // Cierra el bloque.

  // Un pedido por id, o null.
  findById(id: string) {
    // Búsqueda por clave primaria con sus líneas.
    return this.prisma.order.findUnique({ where: { id }, include: withItems });
  } // Cierra el bloque.

  // Crea un pedido y descuenta el stock. O se hace todo, o no se hace nada.
  async create(input: CreateOrderInput) {
    // Recortamos espacios del nombre.
    const customerName = input.customerName.trim();
    // Tras recortar, puede quedar demasiado corto.
    if (customerName.length < 2) {
      // Avisamos del campo concreto.
      throw new BadUserInputError('Revisa los datos del formulario.', [{ field: 'customerName', messages: ['Escribe tu nombre (mínimo 2 caracteres).'] }]);
    } // Cierra el bloque.
    // Normalizamos el correo.
    const customerEmail = input.customerEmail.trim().toLowerCase();
    // Juntamos líneas repetidas del mismo producto.
    const items = mergeItems(input.items);

    // $transaction ejecuta todo con la misma conexión; si algo lanza un error, PostgreSQL deshace los cambios (ROLLBACK).
    return this.prisma.$transaction(async (tx) => {
      // Leemos todos los productos del pedido en una sola consulta.
      const products = await tx.product.findMany({ where: { id: { in: items.map((item) => item.productId) } } });
      // Los indexamos por id.
      const byId = new Map(products.map((product) => [product.id, product]));

      // Si falta algún producto, el pedido no tiene sentido.
      const missing = items.find((item) => !byId.has(item.productId));
      // Lanzamos un error de recurso inexistente.
      if (missing) throw new NotFoundError('Product', missing.productId);

      // Comprobamos el stock de TODAS las líneas para avisar de todo a la vez, no de una en una.
      const shortages: StockShortage[] = items
        // Nos quedamos con las líneas que piden más de lo que hay.
        .filter((item) => byId.get(item.productId)!.stock < item.quantity)
        // Y construimos el detalle de cada una.
        .map((item) => {
          // Producto de la línea.
          const product = byId.get(item.productId)!;
          // Datos para el cliente.
          return { productId: product.id, productName: product.name, requested: item.quantity, available: product.stock };
        }); // Cierra el bloque.
      // Si alguna no alcanza, cancelamos con el detalle completo.
      if (shortages.length > 0) throw new InsufficientStockError(shortages);

      // Reservamos el stock. Este UPDATE solo afecta la fila si TODAVÍA hay unidades (stock >= cantidad).
      // Así, si otra compra se llevó las últimas unidades entre la lectura y este punto, no vendemos de más.
      for (const item of items) {
        // UPDATE "Product" SET stock = stock - q WHERE id = ? AND stock >= q
        const { count } = await tx.product.updateMany({
          // Condición atómica.
          where: { id: item.productId, stock: { gte: item.quantity } },
          // Resta en la propia base, sin leer y escribir desde Node.
          data: { stock: { decrement: item.quantity } },
        }); // Cierra el bloque.
        // count 0 significa que otra compra ganó la carrera.
        if (count === 0) {
          // Leemos el stock actual para informar con datos reales.
          const current = await tx.product.findUniqueOrThrow({ where: { id: item.productId } });
          // Error de stock insuficiente; el throw deshace la transacción.
          throw new InsufficientStockError([{ productId: current.id, productName: current.name, requested: item.quantity, available: current.stock }]);
        } // Cierra el bloque.
      } // Cierra el bloque.

      // El total lo calcula el servidor con los precios de la base, nunca el cliente.
      const totalCents = items.reduce((sum, item) => sum + byId.get(item.productId)!.priceCents * item.quantity, 0);

      // Creamos el pedido y sus líneas en una sola operación anidada.
      return tx.order.create({
        // Datos del pedido.
        data: {
          // Nombre normalizado.
          customerName,
          // Correo normalizado.
          customerEmail,
          // Total calculado.
          totalCents,
          // Líneas, cada una con el precio congelado.
          items: { create: items.map((item) => ({ productId: item.productId, quantity: item.quantity, unitPriceCents: byId.get(item.productId)!.priceCents })) },
        }, // Cierra el bloque.
        // Devolvemos el pedido con sus líneas.
        include: withItems,
      }); // Cierra el bloque.
    }); // Cierra el bloque.
  } // Cierra el bloque.

  // Cambia el estado de un pedido respetando la máquina de estados.
  async updateStatus({ orderId, status }: UpdateOrderStatusInput) {
    // También en una transacción: al cancelar devolvemos stock y eso debe ir junto al cambio de estado.
    return this.prisma.$transaction(async (tx) => {
      // Leemos el pedido con sus líneas.
      const order = await tx.order.findUnique({ where: { id: orderId }, include: withItems });
      // Si no existe, avisamos.
      if (!order) throw new NotFoundError('Order', orderId);
      // Si la transición no está permitida, avisamos con las opciones válidas.
      if (!canTransition(order.status, status)) throw new InvalidStatusTransitionError(order.status, status, allowedTransitions(order.status));

      // Cambiamos el estado solo si sigue siendo el que leímos (control de concurrencia optimista).
      const { count } = await tx.order.updateMany({ where: { id: orderId, status: order.status }, data: { status } });
      // Si otra petición lo cambió antes, la nuestra ya no aplica.
      if (count === 0) {
        // Leemos el estado actual para dar un error preciso.
        const fresh = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
        // Error con el estado real.
        throw new InvalidStatusTransitionError(fresh.status, status, allowedTransitions(fresh.status));
      } // Cierra el bloque.

      // Al cancelar, las unidades vuelven al catálogo.
      if (status === OrderStatus.CANCELLED) {
        // Una actualización por línea.
        for (const item of order.items) {
          // Suma las unidades devueltas.
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        } // Cierra el bloque.
      } // Cierra el bloque.

      // Devolvemos el pedido actualizado.
      return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: withItems });
    }); // Cierra el bloque.
  } // Cierra el bloque.
} // Cierra el bloque.
