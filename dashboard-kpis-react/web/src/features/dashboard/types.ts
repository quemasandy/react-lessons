// Códigos de mercado de los datos.
import type { MarketCode } from '../../data/types'

// Opciones del filtro de período, en meses cerrados.
export const PERIOD_OPTIONS = [3, 6, 12, 24] as const

// Uno de los períodos permitidos.
export type PeriodMonths = (typeof PERIOD_OPTIONS)[number]

// Filtro de mercado: uno concreto o todos juntos.
export type MarketFilter = MarketCode | 'TODOS'

// Lista de mercados para el selector, con su nombre visible.
export const MARKET_OPTIONS: { value: MarketFilter; label: string }[] = [
  // Toda la empresa.
  { value: 'TODOS', label: 'Todos los mercados' },
  // Ecuador.
  { value: 'EC', label: 'Ecuador' },
  // Colombia.
  { value: 'CO', label: 'Colombia' },
  // Perú.
  { value: 'PE', label: 'Perú' },
  // México.
  { value: 'MX', label: 'México' },
// Cierre de la lista.
]

// Filtros que comparten todos los indicadores y gráficos.
export type DashboardFilters = {
  // Meses que abarca el período.
  months: PeriodMonths
  // Mercado elegido.
  market: MarketFilter
// Cierre de DashboardFilters.
}

// Identificadores de cada KPI del tablero.
export type KpiId =
  // Ingreso recurrente anual.
  | 'arr'
  // Crecimiento mensual compuesto del MRR.
  | 'mrrGrowth'
  // Margen bruto.
  | 'grossMargin'
  // Caja disponible.
  | 'cash'
  // Quema neta mensual.
  | 'netBurn'
  // Meses de vida con la caja actual.
  | 'runway'
  // Cumplimiento de la meta de MRR nuevo.
  | 'newMrrAttainment'
  // Cobertura del pipeline.
  | 'pipelineCoverage'
  // Costo de adquirir un cliente.
  | 'cac'
  // Relación entre valor de vida y costo de adquisición.
  | 'ltvCac'
  // Clientes que se van cada mes.
  | 'churn'
  // Retención neta de ingresos.
  | 'nrr'
  // Net Promoter Score.
  | 'nps'
  // Personas en la empresa.
  | 'headcount'
  // Rotación anualizada.
  | 'attrition'
  // Tickets resueltos en plazo.
  | 'sla'
  // Disponibilidad de la plataforma.
  | 'uptime'

// Cómo se muestra un valor.
export type KpiFormat = 'currency' | 'percent' | 'ratio' | 'months' | 'integer' | 'score'

// Si subir es bueno o malo; `neutral` para indicadores sin dirección deseada.
export type KpiDirection = 'higher' | 'lower' | 'neutral'

// Situación de un KPI frente a su meta.
export type KpiStatus = 'en-meta' | 'riesgo' | 'fuera' | 'sin-meta'

// Lo que una tarjeta necesita para dibujarse.
export type KpiSummary = {
  // Qué KPI es.
  id: KpiId
  // Valor del período elegido; null si no hay datos suficientes.
  value: number | null
  // Valor del período anterior de igual duración; null si no hay historia.
  previous: number | null
  // Situación frente a la meta.
  status: KpiStatus
  // Valores mes a mes dentro del período, para el minigráfico.
  series: { month: string; value: number | null }[]
// Cierre de KpiSummary.
}
