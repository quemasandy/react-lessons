// Tipos de entrada de las mutaciones de pedidos, con sus reglas de validación.

// Decoradores de tipos de entrada.
import { Field, ID, InputType, Int } from '@nestjs/graphql';
// Convierte los objetos anidados en instancias para poder validarlos.
import { Type } from 'class-transformer';
// Reglas de validación.
import { ArrayMaxSize, ArrayMinSize, IsEmail, IsEnum, IsInt, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
// Enum de estados.
import { OrderStatus } from './order-status';

// Una línea que el cliente quiere comprar.
@InputType()
export class OrderItemInput {
  // Producto a comprar.
  @Field(() => ID)
  // Debe ser un UUID.
  @IsUUID('all', { message: 'El producto no tiene un id válido.' })
  productId: string;

  // Unidades.
  @Field(() => Int)
  // Entero.
  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  // Al menos una.
  @Min(1, { message: 'La cantidad mínima es 1.' })
  // Límite razonable por línea.
  @Max(99, { message: 'La cantidad máxima por producto es 99.' })
  quantity: number;
}

// Datos para crear un pedido.
@InputType()
export class CreateOrderInput {
  // Nombre del cliente.
  @Field()
  // Al menos dos letras, sin contar espacios de los extremos (lo recortamos en el servicio).
  @MinLength(2, { message: 'Escribe tu nombre (mínimo 2 caracteres).' })
  // Máximo 80.
  @MaxLength(80, { message: 'El nombre admite hasta 80 caracteres.' })
  customerName: string;

  // Correo del cliente.
  @Field()
  // Debe tener formato de correo.
  @IsEmail({}, { message: 'Escribe un correo válido.' })
  customerEmail: string;

  // Líneas del pedido.
  @Field(() => [OrderItemInput])
  // Al menos una línea.
  @ArrayMinSize(1, { message: 'El carrito está vacío.' })
  // Como mucho 50 líneas.
  @ArrayMaxSize(50, { message: 'Un pedido admite hasta 50 productos distintos.' })
  // Valida cada elemento con las reglas de OrderItemInput.
  @ValidateNested({ each: true })
  // Indica a class-transformer la clase de cada elemento.
  @Type(() => OrderItemInput)
  items: OrderItemInput[];
}

// Datos para cambiar el estado de un pedido.
@InputType()
export class UpdateOrderStatusInput {
  // Pedido a modificar.
  @Field(() => ID)
  // Debe ser un UUID.
  @IsUUID('all', { message: 'El pedido no tiene un id válido.' })
  orderId: string;

  // Estado nuevo.
  @Field(() => OrderStatus)
  // Debe ser un valor del enum.
  @IsEnum(OrderStatus)
  status: OrderStatus;
}
