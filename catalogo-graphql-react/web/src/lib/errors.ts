// Traduce cualquier error de Apollo en algo que la pantalla pueda mostrar.

// Clases de error de Apollo Client 4: errores de GraphQL (en "errors") y errores HTTP del servidor.
import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

// Detalle de stock insuficiente, tal como lo envía la API en extensions.shortages.
export type StockShortage = {
  // Producto afectado.
  productId: string;
  // Nombre del producto.
  productName: string;
  // Unidades pedidas.
  requested: number;
  // Unidades disponibles.
  available: number;
}; // Cierra el bloque.

// Forma que usan los componentes.
export type UiError = {
  // Código de la API o uno propio del cliente.
  code: string;
  // Mensaje general para el usuario.
  message: string;
  // Mensaje por campo del formulario (customerEmail → "Escribe un correo válido.").
  fields: Record<string, string>;
  // Líneas sin stock suficiente.
  shortages: StockShortage[];
}; // Cierra el bloque.

// Convierte el error en UiError.
export function toUiError(error: unknown): UiError {
  // Valores por defecto.
  const base: UiError = { code: 'UNKNOWN', message: 'Algo salió mal. Inténtalo de nuevo.', fields: {}, shortages: [] };

  // Errores de GraphQL: la API respondió, pero con una lista "errors".
  if (CombinedGraphQLErrors.is(error)) {
    // Tomamos el primero; nuestra API devuelve un error por operación.
    const first = error.errors[0];
    // Código estable que puso el servidor en extensions.code.
    const code = String(first?.extensions?.code ?? 'UNKNOWN');
    // Errores de campo, si vienen.
    const rawFields = (first?.extensions?.fields as { field: string; messages: string[] }[] | undefined) ?? [];
    // Los convertimos en un objeto campo → primer mensaje.
    const fields = Object.fromEntries(rawFields.map((f) => [f.field, f.messages[0] ?? '']));
    // Faltantes de stock, si vienen.
    const shortages = (first?.extensions?.shortages as StockShortage[] | undefined) ?? [];
    // Devolvemos el mensaje del servidor, que ya está en español.
    return { code, message: first?.message ?? base.message, fields, shortages };
  } // Cierra el bloque.

  // El servidor respondió con un estado HTTP de error (500, 502...).
  if (ServerError.is(error)) {
    // Mensaje genérico.
    return { ...base, code: 'SERVER_ERROR', message: `El servidor respondió con un error (${error.statusCode}).` };
  } // Cierra el bloque.

  // fetch no pudo conectar: la API está apagada o la URL es incorrecta.
  if (error instanceof TypeError) {
    // Pista útil en desarrollo.
    return { ...base, code: 'NETWORK_ERROR', message: 'No pudimos conectar con la API. ¿Está corriendo en el puerto 4000?' };
  } // Cierra el bloque.

  // Cualquier otra cosa.
  return base;
} // Cierra el bloque.
