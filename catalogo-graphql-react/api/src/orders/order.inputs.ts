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
export class OrderItemInput { // Declaración de la clase OrderItemInput.
  // Producto a comprar.
  @Field(() => ID)
  // Debe ser un UUID.
  @IsUUID('all', { message: 'El producto no tiene un id válido.' })
  productId: string; // Tipo TypeScript del campo.

  // Unidades.
  @Field(() => Int)
  // Entero.
  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  // Al menos una.
  @Min(1, { message: 'La cantidad mínima es 1.' })
  // Límite razonable por línea.
  @Max(99, { message: 'La cantidad máxima por producto es 99.' })
  quantity: number; // Tipo TypeScript del campo.
} // Cierra el bloque.

// Datos para crear un pedido.
@InputType()
export class CreateOrderInput { // Declaración de la clase CreateOrderInput.
  // Nombre del cliente.
  @Field()
  // Al menos dos letras, sin contar espacios de los extremos (lo recortamos en el servicio).
  @MinLength(2, { message: 'Escribe tu nombre (mínimo 2 caracteres).' })
  // Máximo 80.
  @MaxLength(80, { message: 'El nombre admite hasta 80 caracteres.' })
  customerName: string; // Tipo TypeScript del campo.

  // Correo del cliente.
  @Field()
  // Debe tener formato de correo.
  @IsEmail({}, { message: 'Escribe un correo válido.' })
  customerEmail: string; // Tipo TypeScript del campo.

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
  items: OrderItemInput[]; // Tipo TypeScript del campo.
} // Cierra el bloque.

// Datos para cambiar el estado de un pedido.
@InputType()
export class UpdateOrderStatusInput { // Declaración de la clase UpdateOrderStatusInput.
  // Pedido a modificar.
  @Field(() => ID)
  // Debe ser un UUID.
  @IsUUID('all', { message: 'El pedido no tiene un id válido.' })
  orderId: string; // Tipo TypeScript del campo.

  // Estado nuevo.
  @Field(() => OrderStatus)
  // Debe ser un valor del enum.
  @IsEnum(OrderStatus)
  status: OrderStatus; // Tipo TypeScript del campo.
} // Cierra el bloque.
