import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../app.module.js';
import type { Env } from '../config/env.js';
import { LLM_PROVIDER, type LlmProvider } from '../llm/llm-provider.js';

// Configuración base de las pruebas: proveedor de prueba sin pausas,
// base de datos en memoria y las carpetas de ejemplo del repo.
const TEST_ENV: Partial<Record<keyof Env, string>> = {
  LLM_PROVIDER: 'fake',
  FAKE_DELAY_MS: '0',
  DATABASE_PATH: ':memory:',
  PSTACK_SKILLS_DIR: 'skills-de-ejemplo',
  PSTACK_AUDIT_DIRS: 'bitacoras-de-ejemplo',
  RUNS_PER_MINUTE: '1000',
};

// Arma la app completa para una prueba, con la configuración que se le pase
// y, si hace falta, otro proveedor de modelos en lugar del de prueba.
export async function createTestApp(
  env: Partial<Record<keyof Env, string>> = {},
  provider?: LlmProvider,
): Promise<INestApplication> {
  let builder = Test.createTestingModule({
    imports: [AppModule.forRoot({ ...TEST_ENV, ...env })],
  });
  if (provider)
    builder = builder.overrideProvider(LLM_PROVIDER).useValue(provider);
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication({ logger: false });
  app.setGlobalPrefix('api');
  await app.init();
  return app;
}
