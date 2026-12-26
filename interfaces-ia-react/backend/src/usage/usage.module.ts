import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RunEntity } from '../runs/run.entity.js';
import { UsageController } from './usage.controller.js';
import { UsageService } from './usage.service.js';

// Control de costo. Exporta el servicio para que RunsModule revise el tope antes de lanzar.
@Module({
  imports: [TypeOrmModule.forFeature([RunEntity])],
  controllers: [UsageController],
  providers: [UsageService],
  exports: [UsageService],
})
export class UsageModule {}
