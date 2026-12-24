// Decorador de módulo y tubería que valida con esquemas Standard Schema como Zod.
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
// Token para registrar una tubería global dentro del contenedor de Nest.
import { APP_PIPE } from '@nestjs/core';
// Módulo de pedidos.
import { OrdersModule } from './orders/orders.module.js';

// Módulo raíz: importa los módulos de cada funcionalidad.
@Module({
  // Funcionalidades de la aplicación.
  imports: [OrdersModule],
  // Proveedores globales.
  providers: [
    // Valida todos los parámetros que declaren `{ schema }`; registrada aquí, también funciona en las pruebas.
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  // Cierre de los proveedores.
  ],
// Cierre de la configuración.
})
// Clase vacía; el decorador hace todo el trabajo.
export class AppModule {}
