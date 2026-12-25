// Rol: módulo de los endpoints de prueba del laboratorio.
// Capa: module de Nest.
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LabController } from './lab.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [LabController],
})
export class LabModule {}
