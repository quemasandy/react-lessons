// Servicio que envuelve al cliente de Prisma para inyectarlo en cualquier parte de NestJS.

// Decorador de servicios y "ganchos" del ciclo de vida de un módulo.
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
// Adaptador de Prisma 7 para PostgreSQL basado en el paquete pg.
import { PrismaPg } from '@prisma/adapter-pg';
// Cliente tipado generado a partir de prisma/schema.prisma.
import { PrismaClient } from '../generated/prisma/client';

// @Injectable permite que NestJS cree una sola instancia y la comparta.
@Injectable()
// Heredamos de PrismaClient: el servicio ES el cliente (this.product, this.order, ...).
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  // Logger de NestJS para imprimir las consultas SQL cuando se pide.
  private readonly logger = new Logger('Prisma');

  // El constructor configura la conexión.
  constructor() {
    // Llamamos al constructor de PrismaClient con el adaptador y el registro de consultas.
    super({
      // Adaptador que abre las conexiones a PostgreSQL con la URL de .env.
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
      // Si PRISMA_LOG_QUERIES=1, Prisma emite un evento por cada consulta SQL.
      log: process.env.PRISMA_LOG_QUERIES === '1' ? [{ emit: 'event', level: 'query' }] : [],
    }); // Cierra el bloque.
    // Escuchamos esos eventos para ver en la terminal cuántas consultas hace cada petición (útil para ver el N+1).
    if (process.env.PRISMA_LOG_QUERIES === '1') {
      // $on('query') recibe cada consulta con su SQL y su duración.
      (this as unknown as PrismaClient<'query'>).$on('query', (event) => {
        // Imprime el SQL y cuánto tardó.
        this.logger.debug(`${event.query} (${event.duration} ms)`);
      }); // Cierra el bloque.
    } // Cierra el bloque.
  } // Cierra el bloque.

  // NestJS llama a este método al arrancar el módulo: abrimos la conexión pronto para fallar rápido si la base no responde.
  async onModuleInit(): Promise<void> {
    // Conecta con PostgreSQL.
    await this.$connect();
  } // Cierra el bloque.

  // NestJS lo llama al apagar la app: cerramos las conexiones con orden.
  async onModuleDestroy(): Promise<void> {
    // Desconecta de PostgreSQL.
    await this.$disconnect();
  } // Cierra el bloque.
} // Cierra el bloque.
