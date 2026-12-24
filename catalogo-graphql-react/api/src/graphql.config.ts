// Configuración de GraphQL (Apollo Server dentro de NestJS).

// Tipo de configuración del driver de Apollo.
import type { ApolloDriverConfig } from '@nestjs/apollo';
// Plugin que muestra Apollo Sandbox en el navegador al abrir /graphql.
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
// join arma rutas de archivos de forma portable.
import { join } from 'node:path';
// Filtro de errores.
import { formatError } from './common/format-error';
// Loaders por petición.
import { createLoaders } from './loaders/loaders';
// Acceso a la base para los loaders.
import type { PrismaService } from './prisma/prisma.service';

// Tipo de un plugin tal como lo espera @nestjs/apollo.
type ApolloPlugin = NonNullable<ApolloDriverConfig['plugins']>[number];

// Crea la configuración; recibe Prisma porque los loaders lo necesitan.
export function createGraphQLConfig(prisma: PrismaService): Omit<ApolloDriverConfig, 'driver'> {
  // Devolvemos las opciones.
  return {
    // Code-first: NestJS escribe el esquema SDL en api/schema.gql a partir de las clases decoradas.
    autoSchemaFile: join(process.cwd(), 'schema.gql'),
    // Ordena el esquema alfabéticamente para que los diffs de Git sean estables.
    sortSchema: true,
    // Desactivamos el playground antiguo; usamos Apollo Sandbox.
    playground: false,
    // Sandbox de Apollo en desarrollo. El doble cast evita un choque de tipos entre las versiones CJS y ESM de @apollo/server; en ejecución es el mismo plugin.
    plugins: [ApolloServerPluginLandingPageLocalDefault() as unknown as ApolloPlugin],
    // Nunca enviamos trazas internas al cliente.
    includeStacktraceInErrorResponses: false,
    // Nuestro filtro de errores.
    formatError,
    // Se ejecuta en cada petición: loaders nuevos para que su caché no se comparta entre peticiones.
    context: ({ req }: { req: unknown }) => ({ req, loaders: createLoaders(prisma) }),
  }; // Cierra el bloque.
} // Cierra el bloque.
