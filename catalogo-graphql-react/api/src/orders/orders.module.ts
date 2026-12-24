// Módulo de pedidos.

// Decorador de módulos.
import { Module } from '@nestjs/common';
// Piezas del módulo.
import { OrderItemResolver } from './order-item.resolver';
import { OrdersResolver } from './orders.resolver'; // Importa OrdersResolver.
import { OrdersService } from './orders.service'; // Importa OrdersService.

// Registramos resolvers y servicio.
@Module({
  // Proveedores del módulo.
  providers: [OrdersResolver, OrderItemResolver, OrdersService],
}) // Cierra el bloque.
// Clase del módulo.
export class OrdersModule {}
