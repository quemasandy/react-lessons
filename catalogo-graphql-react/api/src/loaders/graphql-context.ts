// Forma del contexto que comparte cada resolver durante una petición.

// Tipo de la petición HTTP de Express.
import type { Request } from 'express';
// Loaders por petición.
import type { Loaders } from './loaders';

// Contexto de GraphQL.
export type GraphQLContext = {
  // Petición HTTP original (cabeceras, etc.).
  req: Request;
  // Loaders recién creados para esta petición.
  loaders: Loaders;
}; // Cierra el bloque.
