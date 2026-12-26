import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { mkdirSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import type { Env } from '../config/env.js';
import { RunEntity } from '../runs/run.entity.js';

// Conexión a SQLite con TypeORM. El archivo vive en la máquina del dev.
@Module({
  imports: [
    // forRootAsync espera a ConfigModule para leer DATABASE_PATH ya validado.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const configured = config.get('DATABASE_PATH', { infer: true });
        const database =
          configured === ':memory:'
            ? configured
            : isAbsolute(configured)
              ? configured
              : resolve(process.cwd(), configured);
        // Crea la carpeta del archivo si no existe (por ejemplo backend/data/).
        if (database !== ':memory:')
          mkdirSync(dirname(database), { recursive: true });
        return {
          type: 'better-sqlite3' as const,
          database,
          entities: [RunEntity],
          // Crea y ajusta las tablas al arrancar. Sirve para un panel local;
          // con datos que importen se pasa a migraciones (ver ADR 0009).
          synchronize: true,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
