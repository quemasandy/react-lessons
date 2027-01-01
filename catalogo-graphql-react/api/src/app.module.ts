// Módulo raíz: une la base de datos, GraphQL y los módulos de negocio.

// Decorador de módulos.
import { Module } from '@nestjs/common';
// APP_FILTER registra un filtro de excepciones global desde el propio módulo.
import { APP_FILTER } from '@nestjs/core';
// Driver de Apollo para @nestjs/graphql.
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
// Módulo de GraphQL.
import { GraphQLModule } from '@nestjs/graphql';
// Filtro que deja pasar los errores de negocio sin ensuciar los logs.
import { AppErrorFilter } from './common/graphql-error.filter';
// Configuración de GraphQL.
import { createGraphQLConfig } from './graphql.config';
// Módulos de negocio.
import { OrdersModule } from './orders/orders.module';
import { ProductsModule } from './products/products.module'; // Importa ProductsModule.
// Módulo y servicio de Prisma.
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service'; // Importa PrismaService.

// Declaramos el módulo raíz.
@Module({
  // Módulos que componen la aplicación.
  imports: [
    // Prisma, global.
    PrismaModule,
    // forRootAsync permite inyectar PrismaService para construir la configuración.
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      // Usamos Apollo Server.
      driver: ApolloDriver,
      // Inyectamos Prisma en la fábrica.
      inject: [PrismaService],
      // La fábrica devuelve la configuración.
      useFactory: (prisma: PrismaService) => createGraphQLConfig(prisma),
    }), // Cierra el bloque.
    // Catálogo.
    ProductsModule,
    // Pedidos.
    OrdersModule,
  ], // Cierra el bloque.
  // Proveedores globales del módulo raíz.
  providers: [
    // Filtro de errores de negocio para todos los resolvers.
    { provide: APP_FILTER, useClass: AppErrorFilter },
  ], // Cierra el bloque.
}) // Cierra el bloque.
// Clase del módulo raíz.
export class AppModule {}
