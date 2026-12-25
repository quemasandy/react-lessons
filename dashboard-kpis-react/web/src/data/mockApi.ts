// Generador de los datos simulados.
import { generateMockData } from './generateMockData'
// Tipo de la respuesta.
import type { DashboardData } from './types'

// Escenarios que se pueden forzar desde la dirección para practicar estados de la interfaz.
export type SimulationMode = 'normal' | 'lento' | 'error' | 'vacio'

// Los datos se generan una sola vez y se reutilizan, como si vinieran de una base de datos.
let cache: DashboardData | null = null

// Espera `ms` milisegundos; imita la latencia de una API real.
function wait(ms: number): Promise<void> {
  // setTimeout resuelve la promesa cuando pasa el tiempo.
  return new Promise((resolve) => setTimeout(resolve, ms))
// Cierre de wait.
}

// API simulada: responde como un backend, pero todo ocurre en el navegador.
export async function fetchDashboardData(mode: SimulationMode = 'normal'): Promise<DashboardData> {
  // Medio segundo normalmente, tres segundos en modo lento.
  await wait(mode === 'lento' ? 3_000 : 500)
  // El modo error imita una caída del servidor.
  if (mode === 'error') throw new Error('El servidor de métricas no respondió (error simulado).')
  // Genera los datos la primera vez.
  cache ??= generateMockData()
  // El modo vacío devuelve la misma forma, pero sin filas.
  if (mode === 'vacio') return { ...cache, markets: [], company: [], cohorts: [] }
  // Respuesta normal.
  return cache
// Cierre de fetchDashboardData.
}
