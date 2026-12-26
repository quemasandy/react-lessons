import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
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
      maxTokens: env.NVIDIA_MAX_TOKENS,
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
        createLlmProvider({
          PORT: config.get('PORT', { infer: true }),
          LLM_PROVIDER: config.get('LLM_PROVIDER', { infer: true }),
          NVIDIA_API_KEY: config.get('NVIDIA_API_KEY', { infer: true }),
          NVIDIA_BASE_URL: config.get('NVIDIA_BASE_URL', { infer: true }),
          NVIDIA_MODEL: config.get('NVIDIA_MODEL', { infer: true }),
          NVIDIA_MAX_TOKENS: config.get('NVIDIA_MAX_TOKENS', { infer: true }),
          PSTACK_SKILLS_DIR: config.get('PSTACK_SKILLS_DIR', { infer: true }),
          FAKE_DELAY_MS: config.get('FAKE_DELAY_MS', { infer: true }),
        }),
      inject: [ConfigService],
    },
  ],
  exports: [LLM_PROVIDER],
})
export class LlmModule {}
