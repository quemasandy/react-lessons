// Tipos de salida Order y OrderItem.

// Decoradores de tipos de salida.
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
// Enum de estados (importarlo también lo registra en GraphQL).
import { OrderStatus } from './order-status';

// Línea de pedido.
@ObjectType({ description: 'Línea de un pedido.' })
export class OrderItem {
  // Id de la línea.
  @Field(() => ID)
  id: string;

  // Unidades compradas.
  @Field(() => Int)
  quantity: number;

  // Precio unitario congelado al comprar.
  @Field(() => Int, { description: 'Precio unitario en centavos en el momento de la compra.' })
  unitPriceCents: number;

  // Id del producto; no se expone, lo usa el resolver de `product`.
  productId: string;

  // El campo `product` y `subtotalCents` se resuelven en OrderItemResolver.
}

// Pedido.
@ObjectType({ description: 'Pedido de un cliente.' })
export class Order {
  // Id del pedido.
  @Field(() => ID)
  id: string;

  // Nombre del cliente.
  @Field()
  customerName: string;

  // Correo del cliente.
  @Field()
  customerEmail: string;

  // Estado actual.
  @Field(() => OrderStatus)
  status: OrderStatus;

  // Total en centavos calculado por el servidor.
  @Field(() => Int)
  totalCents: number;

  // Fecha de creación.
  @Field()
  createdAt: Date;

  // Fecha de la última modificación.
  @Field()
  updatedAt: Date;

  // Líneas del pedido (el servicio las trae con `include`).
  @Field(() => [OrderItem])
  items: OrderItem[];

  // `allowedTransitions` se resuelve en OrdersResolver a partir del estado.
}
