// Decorador de módulo.
import { Module } from '@nestjs/common';
// Módulo de pedidos.
import { OrdersModule } from './orders/orders.module.js';

// Módulo raíz: importa los módulos de cada funcionalidad.
@Module({
  // Funcionalidades de la aplicación.
  imports: [OrdersModule],
// Cierre de la configuración.
})
// Clase vacía; el decorador hace todo el trabajo.
export class AppModule {}
