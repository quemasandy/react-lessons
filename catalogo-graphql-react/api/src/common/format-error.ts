// Filtro final de errores: decide qué ve el cliente de cada error antes de enviar la respuesta.

// Tipo del error ya formateado que Apollo va a enviar.
import type { GraphQLFormattedError } from 'graphql';
// Logger de NestJS para registrar los errores inesperados en la terminal.
import { Logger } from '@nestjs/common';
// Nuestros códigos públicos.
import { ErrorCode, PUBLIC_ERROR_CODES } from './errors';

// Códigos que genera el propio GraphQL/Apollo y que también es seguro mostrar (consulta mal escrita, variables inválidas...).
const GRAPHQL_CODES = new Set(['GRAPHQL_PARSE_FAILED', 'GRAPHQL_VALIDATION_FAILED', 'BAD_REQUEST', 'PERSISTED_QUERY_NOT_FOUND', 'OPERATION_RESOLUTION_FAILURE']);

// Logger con el nombre de este filtro.
const logger = new Logger('GraphQLError');

// Función que Apollo llama por cada error. `error` es el original (por si hiciera falta inspeccionarlo).
export function formatError(formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError {
  // Leemos el código que traiga el error (puede faltar).
  const code = String(formatted.extensions?.code ?? ErrorCode.INTERNAL_SERVER_ERROR);
  // Si es un error nuestro o de GraphQL, lo dejamos pasar sin la traza interna.
  if (PUBLIC_ERROR_CODES.has(code) || GRAPHQL_CODES.has(code)) {
    // Copiamos las extensiones para no modificar el objeto original.
    const { stacktrace: _stacktrace, ...extensions } = formatted.extensions ?? {};
    // Devolvemos el mensaje, la ruta y las extensiones públicas.
    return { ...formatted, extensions: { ...extensions, code } };
  } // Cierra el bloque.
  // Cualquier otro error es inesperado: lo registramos completo en el servidor...
  logger.error(formatted.message, error instanceof Error ? error.stack : undefined);
  // ...y al cliente solo le mandamos un mensaje genérico, sin detalles de la base ni del código.
  return {
    // Mensaje neutro para el usuario.
    message: 'Ocurrió un error inesperado. Inténtalo de nuevo.',
    // Conservamos la ruta del campo que falló para depurar en el cliente.
    path: formatted.path,
    // Código estable para el frontend.
    extensions: { code: ErrorCode.INTERNAL_SERVER_ERROR },
  }; // Cierra el bloque.
} // Cierra el bloque.
