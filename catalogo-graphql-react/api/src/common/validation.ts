// Validación de entradas: convierte los fallos de class-validator en un BadUserInputError de GraphQL.

// ValidationPipe valida los argumentos con los decoradores de class-validator.
import { ValidationPipe } from '@nestjs/common';
// Tipo que describe un error de validación de class-validator.
import type { ValidationError } from 'class-validator';
// Nuestro error de entrada inválida.
import { BadUserInputError, type FieldError } from './errors';

// Aplana los errores anidados (por ejemplo items[0].quantity) en una lista de campos.
export function flattenValidationErrors(errors: ValidationError[], parent = ''): FieldError[] {
  // Recorremos cada error y juntamos los resultados en una sola lista.
  return errors.flatMap((error) => {
    // Construimos la ruta del campo: "items.0.quantity".
    const field = parent ? `${parent}.${error.property}` : error.property;
    // Mensajes de este nivel (constraints es un objeto regla → mensaje).
    const own: FieldError[] = error.constraints ? [{ field, messages: Object.values(error.constraints) }] : [];
    // Errores de los objetos hijos, con la ruta acumulada.
    const children = flattenValidationErrors(error.children ?? [], field);
    // Devolvemos los propios seguidos de los de los hijos.
    return [...own, ...children];
  }); // Cierra el bloque.
} // Cierra el bloque.

// Crea el ValidationPipe global de la aplicación.
export function createValidationPipe(): ValidationPipe {
  // Configuramos el pipe.
  return new ValidationPipe({
    // Convierte los objetos planos de GraphQL en instancias de las clases de entrada (necesario para validar anidados).
    transform: true,
    // Elimina propiedades que no tengan decoradores.
    whitelist: true,
    // Cuando hay errores, lanzamos nuestro error en lugar de una excepción HTTP 400.
    exceptionFactory: (errors) => new BadUserInputError('Revisa los datos del formulario.', flattenValidationErrors(errors)),
  }); // Cierra el bloque.
} // Cierra el bloque.
