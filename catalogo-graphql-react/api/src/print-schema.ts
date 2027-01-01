// Genera api/schema.gql sin base de datos (se ejecuta compilado: npm run schema:print), solo a partir de los resolvers (lo usa el frontend para generar tipos).

// Reflect-metadata es necesario para leer los decoradores fuera de NestFactory.
import 'reflect-metadata';
// NestFactory para crear un contexto mínimo.
import { NestFactory } from '@nestjs/core';
// Fábrica de esquemas y su módulo.
import { GraphQLSchemaBuilderModule, GraphQLSchemaFactory } from '@nestjs/graphql';
// printSchema convierte el esquema en texto SDL; lexicographicSortSchema lo ordena.
import { lexicographicSortSchema, printSchema } from 'graphql';
// Para escribir el archivo.
import { writeFileSync } from 'node:fs';
// Para armar la ruta.
import { join } from 'node:path';
// Los resolvers que forman el esquema.
import { OrderItemResolver } from './orders/order-item.resolver';
import { OrdersResolver } from './orders/orders.resolver'; // Importa OrdersResolver.
import { ProductsResolver } from './products/products.resolver'; // Importa ProductsResolver.

// Función principal.
async function main(): Promise<void> {
  // Contexto de NestJS que solo contiene el constructor de esquemas.
  const app = await NestFactory.createApplicationContext(GraphQLSchemaBuilderModule, { logger: false });
  // Obtenemos la fábrica.
  const factory = app.get(GraphQLSchemaFactory);
  // Construimos el esquema con los resolvers.
  const schema = await factory.create([ProductsResolver, OrdersResolver, OrderItemResolver]);
  // Escribimos el SDL ordenado, igual que hace autoSchemaFile con sortSchema.
  writeFileSync(join(process.cwd(), 'schema.gql'), printSchema(lexicographicSortSchema(schema)) + '\n');
  // Cerramos el contexto.
  await app.close();
  // Aviso en la terminal.
  console.log('schema.gql actualizado');
} // Cierra el bloque.

// Ejecutamos.
void main();
