// Errores de negocio de la API. Cada uno viaja al cliente con un código estable en extensions.code.

// GraphQLError es la clase de error que Apollo Server sabe convertir en la lista "errors" de la respuesta.
import { GraphQLError } from 'graphql';

// Códigos que el frontend puede usar para decidir qué mensaje mostrar.
export enum ErrorCode {
  // Datos de entrada con formato o valores inválidos.
  BAD_USER_INPUT = 'BAD_USER_INPUT',
  // El recurso pedido no existe.
  NOT_FOUND = 'NOT_FOUND',
  // No hay unidades suficientes para el pedido.
  INSUFFICIENT_STOCK = 'INSUFFICIENT_STOCK',
  // El pedido no puede pasar del estado actual al pedido.
  INVALID_STATUS_TRANSITION = 'INVALID_STATUS_TRANSITION',
  // Fallo inesperado del servidor; el mensaje real se oculta al cliente.
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
} // Cierra el bloque.

// Lista de códigos que nosotros lanzamos a propósito y que es seguro mostrar al cliente.
export const PUBLIC_ERROR_CODES: ReadonlySet<string> = new Set([
  // Entrada inválida.
  ErrorCode.BAD_USER_INPUT,
  // Recurso inexistente.
  ErrorCode.NOT_FOUND,
  // Falta de stock.
  ErrorCode.INSUFFICIENT_STOCK,
  // Cambio de estado prohibido.
  ErrorCode.INVALID_STATUS_TRANSITION,
]); // Cierra el bloque.

// Detalle de un campo inválido: qué campo y qué falló.
export type FieldError = {
  // Ruta del campo, por ejemplo "customerEmail" o "items.0.quantity".
  field: string;
  // Mensajes en español para ese campo.
  messages: string[];
}; // Cierra el bloque.

// Detalle de un producto sin stock suficiente.
export type StockShortage = {
  // Producto afectado.
  productId: string;
  // Nombre para que el frontend pueda mostrarlo sin otra consulta.
  productName: string;
  // Unidades pedidas.
  requested: number;
  // Unidades que quedan.
  available: number;
}; // Cierra el bloque.

// Clase base: todos nuestros errores llevan un código y, opcionalmente, datos extra.
export class AppError extends GraphQLError {
  // El constructor recibe el mensaje, el código y los datos adicionales.
  constructor(message: string, code: ErrorCode, details: Record<string, unknown> = {}) {
    // Guardamos el código y los datos en extensions, que Apollo envía tal cual al cliente.
    super(message, { extensions: { code, ...details } });
  } // Cierra el bloque.
} // Cierra el bloque.

// Error de validación de entrada con la lista de campos que fallaron.
export class BadUserInputError extends AppError {
  // Recibe el mensaje general y los errores por campo.
  constructor(message: string, fields: FieldError[] = []) {
    // Código BAD_USER_INPUT con los campos en extensions.fields.
    super(message, ErrorCode.BAD_USER_INPUT, { fields });
  } // Cierra el bloque.
} // Cierra el bloque.

// Error de recurso inexistente.
export class NotFoundError extends AppError {
  // Recibe el tipo de recurso y su id.
  constructor(resource: 'Product' | 'Order', id: string) {
    // Mensaje legible y datos para que el cliente sepa qué falta.
    super(`${resource === 'Product' ? 'El producto' : 'El pedido'} ${id} no existe.`, ErrorCode.NOT_FOUND, { resource, id });
  } // Cierra el bloque.
} // Cierra el bloque.

// Error de stock insuficiente con todas las líneas que no alcanzan.
export class InsufficientStockError extends AppError {
  // Recibe la lista de faltantes.
  constructor(shortages: StockShortage[]) {
    // Construimos un mensaje con cada producto que no alcanza.
    const detail = shortages.map((s) => `«${s.productName}» (pediste ${s.requested}, quedan ${s.available})`).join(', ');
    // Código INSUFFICIENT_STOCK con el detalle en extensions.shortages.
    super(`No hay stock suficiente para: ${detail}.`, ErrorCode.INSUFFICIENT_STOCK, { shortages });
  } // Cierra el bloque.
} // Cierra el bloque.

// Error de transición de estado no permitida.
export class InvalidStatusTransitionError extends AppError {
  // Recibe el estado actual, el pedido y los permitidos.
  constructor(from: string, to: string, allowed: readonly string[]) {
    // Mensaje con los estados y la lista de opciones válidas.
    super(`Un pedido en ${from} no puede pasar a ${to}.`, ErrorCode.INVALID_STATUS_TRANSITION, { from, to, allowed });
  } // Cierra el bloque.
} // Cierra el bloque.
