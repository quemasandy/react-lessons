// Filtro de excepciones para GraphQL: devuelve nuestros errores de negocio tal cual, sin registrarlos como fallos del servidor.

// Catch indica qué tipo de excepción atiende este filtro.
import { Catch } from '@nestjs/common';
// Interfaz de los filtros de GraphQL en NestJS.
import type { GqlExceptionFilter } from '@nestjs/graphql';
// Clase base de nuestros errores.
import { AppError } from './errors';

// Solo atiende AppError; el resto sigue el camino normal (y formatError lo oculta).
@Catch(AppError)
export class AppErrorFilter implements GqlExceptionFilter { // Declaración de la clase AppErrorFilter.
  // Devolver el error hace que Apollo lo ponga en "errors" de la respuesta.
  catch(exception: AppError): AppError {
    // Un stock insuficiente es una respuesta esperada, no un incidente: no lo imprimimos como ERROR.
    return exception;
  } // Cierra el bloque.
} // Cierra el bloque.
