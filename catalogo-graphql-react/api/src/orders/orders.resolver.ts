// Resolver de pedidos: consultas, mutaciones y el campo calculado allowedTransitions.

// Decoradores de resolvers.
import { Args, Context, ID, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
// Tipo del contexto con los loaders de la petición.
import type { GraphQLContext } from '../loaders/graphql-context';
// Pipe que valida ids.
import { UuidPipe } from '../common/uuid.pipe';
// Tipos de salida y entrada.
import { Order } from './order.model';
import { CreateOrderInput, UpdateOrderStatusInput } from './order.inputs'; // Importa CreateOrderInput, UpdateOrderStatusInput.
// Estados y transiciones.
import { allowedTransitions, OrderStatus } from './order-status';
// Servicio.
import { OrdersService } from './orders.service';

// Atiende el tipo Order.
@Resolver(() => Order)
export class OrdersResolver { // Declaración de la clase OrdersResolver.
  // Inyectamos el servicio.
  constructor(private readonly ordersService: OrdersService) {}

  // query orders(status, first): últimos pedidos.
  @Query(() => [Order])
  orders( // Método orders.
    // Filtro opcional por estado.
    @Args('status', { type: () => OrderStatus, nullable: true }) status: OrderStatus | null,
    // Cuántos pedidos traer.
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
  ) { // Cierra los parámetros y abre el cuerpo del método.
    // Limitamos a 50 para no devolver listas enormes.
    return this.ordersService.findMany(status, Math.min(Math.max(first, 1), 50));
  } // Cierra el bloque.

  // query order(id): un pedido o null.
  @Query(() => Order, { nullable: true })
  order(@Args('id', { type: () => ID }, UuidPipe) id: string) { // Método order.
    // Delegamos en el servicio.
    return this.ordersService.findById(id);
  } // Cierra el bloque.

  // mutation createOrder(input): crea el pedido o falla con un error de negocio.
  @Mutation(() => Order, { description: 'Crea un pedido y reserva el stock. Errores: BAD_USER_INPUT, NOT_FOUND, INSUFFICIENT_STOCK.' })
  async createOrder(@Args('input') input: CreateOrderInput, @Context() context: GraphQLContext) { // Método createOrder; recibe también el contexto de la petición.
    // El ValidationPipe global ya validó `input` antes de llegar aquí.
    const order = await this.ordersService.create(input);
    // El stock cambió: vaciamos la caché del DataLoader para que OrderItem.product lea los valores nuevos,
    // incluso si la misma petición ya había cargado esos productos (por ejemplo, dos mutaciones con alias).
    context.loaders.productById.clearAll();
    // Devolvemos el pedido; GraphQL resolverá sus campos después.
    return order;
  } // Cierra el bloque.

  // mutation updateOrderStatus(input): avanza o cancela un pedido.
  @Mutation(() => Order, { description: 'Cambia el estado. Errores: NOT_FOUND, INVALID_STATUS_TRANSITION.' })
  async updateOrderStatus(@Args('input') input: UpdateOrderStatusInput, @Context() context: GraphQLContext) { // Método updateOrderStatus; recibe también el contexto.
    // Delegamos en el servicio.
    const order = await this.ordersService.updateStatus(input);
    // Una cancelación devuelve stock: misma limpieza del DataLoader que en createOrder.
    context.loaders.productById.clearAll();
    // Devolvemos el pedido actualizado.
    return order;
  } // Cierra el bloque.

  // Campo calculado: el servidor dice qué botones de estado tiene sentido mostrar.
  @ResolveField(() => [OrderStatus], { description: 'Estados a los que puede pasar este pedido.' })
  allowedTransitions(@Parent() order: Order): readonly OrderStatus[] { // Método allowedTransitions.
    // Consultamos la máquina de estados.
    return allowedTransitions(order.status);
  } // Cierra el bloque.
} // Cierra el bloque.
