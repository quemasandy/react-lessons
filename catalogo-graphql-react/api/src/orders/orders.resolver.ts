// Resolver de pedidos: consultas, mutaciones y el campo calculado allowedTransitions.

// Decoradores de resolvers.
import { Args, ID, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
// Pipe que valida ids.
import { UuidPipe } from '../common/uuid.pipe';
// Tipos de salida y entrada.
import { Order } from './order.model';
import { CreateOrderInput, UpdateOrderStatusInput } from './order.inputs';
// Estados y transiciones.
import { allowedTransitions, OrderStatus } from './order-status';
// Servicio.
import { OrdersService } from './orders.service';

// Atiende el tipo Order.
@Resolver(() => Order)
export class OrdersResolver {
  // Inyectamos el servicio.
  constructor(private readonly ordersService: OrdersService) {}

  // query orders(status, first): últimos pedidos.
  @Query(() => [Order])
  orders(
    // Filtro opcional por estado.
    @Args('status', { type: () => OrderStatus, nullable: true }) status: OrderStatus | null,
    // Cuántos pedidos traer.
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
  ) {
    // Limitamos a 50 para no devolver listas enormes.
    return this.ordersService.findMany(status, Math.min(Math.max(first, 1), 50));
  }

  // query order(id): un pedido o null.
  @Query(() => Order, { nullable: true })
  order(@Args('id', { type: () => ID }, UuidPipe) id: string) {
    // Delegamos en el servicio.
    return this.ordersService.findById(id);
  }

  // mutation createOrder(input): crea el pedido o falla con un error de negocio.
  @Mutation(() => Order, { description: 'Crea un pedido y reserva el stock. Errores: BAD_USER_INPUT, NOT_FOUND, INSUFFICIENT_STOCK.' })
  createOrder(@Args('input') input: CreateOrderInput) {
    // El ValidationPipe global ya validó `input` antes de llegar aquí.
    return this.ordersService.create(input);
  }

  // mutation updateOrderStatus(input): avanza o cancela un pedido.
  @Mutation(() => Order, { description: 'Cambia el estado. Errores: NOT_FOUND, INVALID_STATUS_TRANSITION.' })
  updateOrderStatus(@Args('input') input: UpdateOrderStatusInput) {
    // Delegamos en el servicio.
    return this.ordersService.updateStatus(input);
  }

  // Campo calculado: el servidor dice qué botones de estado tiene sentido mostrar.
  @ResolveField(() => [OrderStatus], { description: 'Estados a los que puede pasar este pedido.' })
  allowedTransitions(@Parent() order: Order): readonly OrderStatus[] {
    // Consultamos la máquina de estados.
    return allowedTransitions(order.status);
  }
}
