// Módulo que expone PrismaService a toda la aplicación.

// Global evita tener que importar este módulo en cada módulo que use la base.
import { Global, Module } from '@nestjs/common';
// El servicio que compartimos.
import { PrismaService } from './prisma.service';

// @Global hace visible el proveedor en todos los módulos.
@Global()
// Declaramos el módulo.
@Module({
  // NestJS crea una instancia de PrismaService.
  providers: [PrismaService],
  // Y la deja disponible para otros módulos.
  exports: [PrismaService],
}) // Cierra el bloque.
// Clase vacía: la configuración está en el decorador.
export class PrismaModule {}
