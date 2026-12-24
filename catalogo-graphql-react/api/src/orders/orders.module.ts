// Módulo de pedidos.

// Decorador de módulos.
import { Module } from '@nestjs/common';
// Piezas del módulo.
import { OrderItemResolver } from './order-item.resolver';
import { OrdersResolver } from './orders.resolver';
import { OrdersService } from './orders.service';

// Registramos resolvers y servicio.
@Module({
  // Proveedores del módulo.
  providers: [OrdersResolver, OrderItemResolver, OrdersService],
})
// Clase del módulo.
export class OrdersModule {}
