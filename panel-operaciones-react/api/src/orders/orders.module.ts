// Decorador de módulo y tipo de un proveedor.
import { Module, type Provider } from '@nestjs/common';
// Implementación en memoria.
import { InMemoryOrdersRepository } from './in-memory-orders.repository.js';
// Controlador de pedidos.
import { OrdersController } from './orders.controller.js';
// Bus de eventos de pedidos.
import { OrdersEvents } from './orders.events.js';
// Gateway de WebSocket.
import { OrdersGateway } from './orders.gateway.js';
// Contrato del repositorio, usado como token.
import { OrdersRepository } from './orders.repository.js';
// Servicio de pedidos.
import { OrdersService } from './orders.service.js';
// Simulador de pedidos en vivo.
import { OrdersSimulator } from './orders.simulator.js';
// Implementación con PostgreSQL.
import { PrismaOrdersRepository } from './prisma-orders.repository.js';

// Proveedor del repositorio: decide la implementación al arrancar, según haya o no DATABASE_URL.
const ordersRepositoryProvider: Provider = {
  // Quien pida OrdersRepository recibe lo que devuelva la fábrica.
  provide: OrdersRepository,
  // La fábrica corre una vez, cuando Nest crea los proveedores.
  useFactory: (): OrdersRepository => {
    // URL de PostgreSQL, si está configurada.
    const url = process.env.DATABASE_URL;
    // Con URL, PostgreSQL; sin ella, memoria.
    return url ? new PrismaOrdersRepository(url) : new InMemoryOrdersRepository();
  // Cierre de la fábrica.
  },
// Cierre del proveedor.
};

// Módulo de la funcionalidad de pedidos: agrupa su controlador y sus proveedores.
@Module({
  // Controladores que exponen rutas HTTP.
  controllers: [OrdersController],
  // Clases que Nest crea e inyecta dentro de este módulo.
  providers: [OrdersService, ordersRepositoryProvider, OrdersEvents, OrdersGateway, OrdersSimulator],
// Cierre de la configuración del módulo.
})
// Clase vacía; el decorador hace todo el trabajo.
export class OrdersModule {}
