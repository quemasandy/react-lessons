// Módulo de productos.

// Decorador de módulos.
import { Module } from '@nestjs/common';
// Piezas del módulo.
import { ProductsResolver } from './products.resolver';
import { ProductsService } from './products.service'; // Importa ProductsService.

// Registramos el resolver y el servicio.
@Module({
  // Proveedores que crea NestJS.
  providers: [ProductsResolver, ProductsService],
  // Exportamos el servicio por si otro módulo lo necesita.
  exports: [ProductsService],
}) // Cierra el bloque.
// Clase del módulo.
export class ProductsModule {}
