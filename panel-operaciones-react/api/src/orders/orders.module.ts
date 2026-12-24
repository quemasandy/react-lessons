// Decorador de módulo.
import { Module } from '@nestjs/common';
// Controlador de pedidos.
import { OrdersController } from './orders.controller.js';
// Repositorio en memoria.
import { OrdersRepository } from './orders.repository.js';
// Servicio de pedidos.
import { OrdersService } from './orders.service.js';

// Módulo de la funcionalidad de pedidos: agrupa su controlador y sus proveedores.
@Module({
  // Controladores que exponen rutas HTTP.
  controllers: [OrdersController],
  // Clases que Nest crea e inyecta dentro de este módulo.
  providers: [OrdersService, OrdersRepository],
// Cierre de la configuración del módulo.
})
// Clase vacía; el decorador hace todo el trabajo.
export class OrdersModule {}
