import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { validateEnv } from './config/env.js';
import { HealthController } from './health/health.controller.js';
import { RunsModule } from './runs/runs.module.js';
import { SkillsModule } from './skills/skills.module.js';

// Módulo raíz: junta la configuración y los módulos de cada parte del panel.
@Module({
  imports: [
    // Lee backend/.env, valida las variables y las deja disponibles en toda la app.
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    SkillsModule,
    RunsModule,
  ],
  controllers: [HealthController],
  providers: [
    // Valida los cuerpos que declaran un schema (como el de POST /api/runs).
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}
