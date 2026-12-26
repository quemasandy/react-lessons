import {
  type DynamicModule,
  Module,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuditModule } from './audit/audit.module.js';
import { type Env, validateEnv } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthController } from './health/health.controller.js';
import { RunsModule } from './runs/runs.module.js';
import { SkillsModule } from './skills/skills.module.js';
import { UsageModule } from './usage/usage.module.js';

// Módulo raíz: junta la configuración y los módulos de cada parte del panel.
@Module({})
export class AppModule {
  // main.ts lo llama sin argumentos. Las pruebas pasan su propia configuración
  // y así no dependen del backend/.env de quien las corre.
  static forRoot(
    overrides?: Partial<Record<keyof Env, string>>,
  ): DynamicModule {
    return {
      module: AppModule,
      imports: [
        // Lee backend/.env, valida las variables y las deja disponibles en toda la app.
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: overrides !== undefined,
          validate: (raw) => validateEnv({ ...raw, ...overrides }),
        }),
        // Límite de corridas por minuto, para no agotar la cuota de NVIDIA.
        ThrottlerModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService<Env, true>) => ({
            throttlers: [
              {
                name: 'runs',
                ttl: 60_000,
                limit: config.get('RUNS_PER_MINUTE', { infer: true }),
              },
            ],
            errorMessage:
              'Lanzaste demasiadas corridas seguidas. Espera un minuto y vuelve a intentarlo.',
          }),
        }),
        DatabaseModule,
        SkillsModule,
        RunsModule,
        UsageModule,
        AuditModule,
      ],
      controllers: [HealthController],
      providers: [
        // Valida los parámetros que declaran un schema (como el cuerpo de POST /api/runs).
        { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
      ],
    };
  }
}
