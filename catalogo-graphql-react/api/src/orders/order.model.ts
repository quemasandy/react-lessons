// Tipos de salida Order y OrderItem.

// Decoradores de tipos de salida.
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
// Enum de estados (importarlo también lo registra en GraphQL).
import { OrderStatus } from './order-status';

// Línea de pedido.
@ObjectType({ description: 'Línea de un pedido.' })
export class OrderItem { // Declaración de la clase OrderItem.
  // Id de la línea.
  @Field(() => ID)
  id: string; // Tipo TypeScript del campo.

  // Unidades compradas.
  @Field(() => Int)
  quantity: number; // Tipo TypeScript del campo.

  // Precio unitario congelado al comprar.
  @Field(() => Int, { description: 'Precio unitario en centavos en el momento de la compra.' })
  unitPriceCents: number; // Tipo TypeScript del campo.

  // Id del producto; no se expone, lo usa el resolver de `product`.
  productId: string;

  // El campo `product` y `subtotalCents` se resuelven en OrderItemResolver.
}

// Pedido.
@ObjectType({ description: 'Pedido de un cliente.' })
export class Order { // Declaración de la clase Order.
  // Id del pedido.
  @Field(() => ID)
  id: string; // Tipo TypeScript del campo.

  // Nombre del cliente.
  @Field()
  customerName: string; // Tipo TypeScript del campo.

  // Correo del cliente.
  @Field()
  customerEmail: string; // Tipo TypeScript del campo.

  // Estado actual.
  @Field(() => OrderStatus)
  status: OrderStatus; // Tipo TypeScript del campo.

  // Total en centavos calculado por el servidor.
  @Field(() => Int)
  totalCents: number; // Tipo TypeScript del campo.

  // Fecha de creación.
  @Field()
  createdAt: Date; // Tipo TypeScript del campo.

  // Fecha de la última modificación.
  @Field()
  updatedAt: Date; // Tipo TypeScript del campo.

  // Líneas del pedido (el servicio las trae con `include`).
  @Field(() => [OrderItem])
  items: OrderItem[]; // Tipo TypeScript del campo.

  // `allowedTransitions` se resuelve en OrdersResolver a partir del estado.
}
