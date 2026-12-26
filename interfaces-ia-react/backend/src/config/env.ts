import type { ConfigService } from '@nestjs/config';
import { z } from 'zod';

// Esquema de las variables de entorno que usa el backend.
// Se valida al arrancar: si algo falta o está mal, la app no inicia.
export const envSchema = z.object({
  // Puerto HTTP del backend. Vite reenvía /api a este puerto en desarrollo.
  PORT: z.coerce.number().int().positive().default(3000),
  // Proveedor del modelo: "nvidia" usa NVIDIA NIM, "fake" usa respuestas de prueba.
  // Si no se indica, se elige "nvidia" cuando hay clave y "fake" cuando no.
  LLM_PROVIDER: z.enum(['nvidia', 'fake']).optional(),
  // Clave de NVIDIA. Solo vive en el backend, nunca se envía al navegador.
  NVIDIA_API_KEY: z.string().trim().optional(),
  // URL base de la API alojada de NVIDIA NIM.
  NVIDIA_BASE_URL: z.url().default('https://integrate.api.nvidia.com/v1'),
  // Modelo de NVIDIA que responde las corridas.
  NVIDIA_MODEL: z.string().min(1).default('nvidia/nemotron-3-super-120b-a12b'),
  // Tope de tokens de salida por corrida. Se le pasa al proveedor y,
  // si la respuesta llega a ese tope, la corrida termina como "limit".
  RUN_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(1024),
  // Tope de tokens por día, sumando todas las corridas. 0 significa sin tope.
  DAILY_TOKEN_BUDGET: z.coerce.number().int().min(0).default(100_000),
  // Corridas que se pueden lanzar por minuto. Cuida la cuota de NVIDIA.
  RUNS_PER_MINUTE: z.coerce.number().int().positive().default(10),
  // Precio en dólares por millón de tokens, para estimar el costo.
  // Por defecto 0, porque el plan gratuito de NVIDIA no cobra.
  PRICE_INPUT_PER_MILLION_USD: z.coerce.number().min(0).default(0),
  PRICE_OUTPUT_PER_MILLION_USD: z.coerce.number().min(0).default(0),
  // Archivo de SQLite con el historial. ":memory:" lo guarda solo en memoria (pruebas).
  DATABASE_PATH: z.string().min(1).default('data/panel.sqlite'),
  // Carpeta con las skills (cada una en su carpeta con un SKILL.md).
  // Por defecto usa las skills de ejemplo que vienen en el repo.
  PSTACK_SKILLS_DIR: z.string().min(1).default('skills-de-ejemplo'),
  // Carpetas de proyectos donde buscar bitácoras de pstack (decisions.tsv o .audit/*.tsv),
  // separadas por comas. Por defecto, la bitácora de ejemplo del repo.
  PSTACK_AUDIT_DIRS: z.string().min(1).default('bitacoras-de-ejemplo'),
  // Pausa entre palabras del proveedor de prueba, en milisegundos.
  FAKE_DELAY_MS: z.coerce.number().int().min(0).default(40),
});

// Tipo de la configuración ya validada.
export type Env = z.infer<typeof envSchema>;

// Función que usa ConfigModule para validar process.env.
export function validateEnv(raw: Record<string, unknown>): Env {
  // safeParse no lanza: devuelve éxito o la lista de problemas.
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    // Se listan los nombres de las variables con problemas, nunca sus valores,
    // para no imprimir la clave en la consola por accidente.
    const fields = result.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Variables de entorno inválidas: ${fields}`);
  }
  return result.data;
}

// Lee toda la configuración validada de una vez, con sus tipos.
export function readEnv(config: ConfigService<Env, true>): Env {
  const keys = Object.keys(envSchema.shape) as (keyof Env)[];
  return Object.fromEntries(
    keys.map((key) => [key, config.get(key, { infer: true })]),
  ) as Env;
}
