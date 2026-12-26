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
  // Máximo de tokens que puede devolver el modelo en una corrida.
  NVIDIA_MAX_TOKENS: z.coerce.number().int().positive().default(1024),
  // Carpeta con las skills (cada una en su carpeta con un SKILL.md).
  // Por defecto usa las skills de ejemplo que vienen en el repo.
  PSTACK_SKILLS_DIR: z.string().min(1).default('skills-de-ejemplo'),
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
