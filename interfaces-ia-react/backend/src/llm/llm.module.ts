import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type Env, readEnv } from '../config/env.js';
import { FakeProvider } from './fake.provider.js';
import { LLM_PROVIDER, type LlmProvider } from './llm-provider.js';
import { NvidiaNimProvider } from './nvidia-nim.provider.js';

// Elige el proveedor según la configuración. Es el único lugar que lo decide:
// cambiar de proveedor es cambiar una variable de entorno.
export function createLlmProvider(env: Env): LlmProvider {
  const logger = new Logger('LlmModule');
  const wanted = env.LLM_PROVIDER ?? (env.NVIDIA_API_KEY ? 'nvidia' : 'fake');

  if (wanted === 'nvidia') {
    if (!env.NVIDIA_API_KEY) {
      throw new Error(
        'LLM_PROVIDER=nvidia necesita NVIDIA_API_KEY en backend/.env.',
      );
    }
    logger.log(`Proveedor: NVIDIA NIM (${env.NVIDIA_MODEL})`);
    return new NvidiaNimProvider({
      apiKey: env.NVIDIA_API_KEY,
      baseUrl: env.NVIDIA_BASE_URL,
      model: env.NVIDIA_MODEL,
    });
  }

  logger.log('Proveedor: de prueba (sin clave de NVIDIA)');
  return new FakeProvider(env.FAKE_DELAY_MS);
}

@Module({
  providers: [
    {
      provide: LLM_PROVIDER,
      // useFactory recibe lo que pide inject, ya construido por Nest.
      useFactory: (config: ConfigService<Env, true>) =>
        createLlmProvider(readEnv(config)),
      inject: [ConfigService],
    },
  ],
  exports: [LLM_PROVIDER],
})
export class LlmModule {}
