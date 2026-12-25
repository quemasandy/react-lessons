// Tipos de los datos simulados.
import type { Area, DashboardData, MarketCode, PipelineStage } from '../../../data/types'
// Tipos de los filtros.
import type { DashboardFilters } from '../types'
// Cálculos compartidos con las tarjetas.
import { computeKpis, filterMarketRows, getPeriodMonths, mrrEnd } from './calculations'

// Orden fijo de los mercados: el color sigue al mercado, no a su posición en el filtro.
export const MARKET_ORDER: MarketCode[] = ['EC', 'CO', 'PE', 'MX']

// Fila del gráfico de MRR: un mes y el MRR de cada mercado (undefined si aún no operaba).
export type MrrByMarketPoint = { month: string } & Partial<Record<MarketCode, number>>

// MRR de cierre por mes y mercado.
export function buildMrrByMarket(data: DashboardData, filters: DashboardFilters): MrrByMarketPoint[] {
  // Meses del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Filas del período ya filtradas por mercado.
  const rows = filterMarketRows(data.markets, filters.market, current)
  // Una fila de gráfico por mes.
  return current.map((month) => {
    // Punto vacío con su mes.
    const point: MrrByMarketPoint = { month }
    // Rellena el MRR de cada mercado que tenga fila ese mes.
    for (const row of rows.filter((item) => item.month === month)) point[row.market] = mrrEnd(row)
    // Devuelve el punto.
    return point
  // Cierre del map.
  })
// Cierre de buildMrrByMarket.
}

// Fila del gráfico de movimientos: lo que suma va en positivo y lo que resta en negativo.
export type MrrMovementPoint = { month: string; nuevo: number; expansion: number; contraccion: number; churn: number; neto: number }

// Puente de MRR mes a mes.
export function buildMrrMovements(data: DashboardData, filters: DashboardFilters): MrrMovementPoint[] {
  // Meses del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Filas filtradas.
  const rows = filterMarketRows(data.markets, filters.market, current)
  // Un punto por mes.
  return current.map((month) => {
    // Filas de ese mes.
    const monthRows = rows.filter((row) => row.month === month)
    // Suma de altas.
    const nuevo = monthRows.reduce((total, row) => total + row.newMrr, 0)
    // Suma de expansión.
    const expansion = monthRows.reduce((total, row) => total + row.expansionMrr, 0)
    // Contracción en negativo para que la barra baje.
    const contraccion = -monthRows.reduce((total, row) => total + row.contractionMrr, 0)
    // Churn en negativo.
    const churn = -monthRows.reduce((total, row) => total + row.churnedMrr, 0)
    // Cambio neto del mes.
    return { month, nuevo, expansion, contraccion, churn, neto: nuevo + expansion + contraccion + churn }
  // Cierre del map.
  })
// Cierre de buildMrrMovements.
}

// Serie mensual de un KPI ya calculado por computeKpis (caja, burn, churn, SLA…).
export function buildMonthlyKpi(data: DashboardData, filters: DashboardFilters, id: 'cash' | 'netBurn' | 'churn' | 'ltvCac' | 'sla'): { month: string; value: number | null }[] {
  // Meses del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Calcula el KPI para cada mes suelto.
  return current.map((month) => ({ month, value: computeKpis(data, filters.market, [month])[id] }))
// Cierre de buildMonthlyKpi.
}

// Fila del gráfico NPS: porcentajes de cada grupo de respuestas.
export type NpsPoint = { month: string; promotores: number; pasivos: number; detractores: number; nps: number }

// Composición de las encuestas NPS por mes.
export function buildNps(data: DashboardData, filters: DashboardFilters): NpsPoint[] {
  // Meses del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Filas filtradas.
  const rows = filterMarketRows(data.markets, filters.market, current)
  // Solo meses con respuestas.
  return current.flatMap((month) => {
    // Filas del mes.
    const monthRows = rows.filter((row) => row.month === month)
    // Promotores del mes.
    const promoters = monthRows.reduce((total, row) => total + row.npsPromoters, 0)
    // Pasivos del mes.
    const passives = monthRows.reduce((total, row) => total + row.npsPassives, 0)
    // Detractores del mes.
    const detractors = monthRows.reduce((total, row) => total + row.npsDetractors, 0)
    // Total de respuestas.
    const total = promoters + passives + detractors
    // Un mes sin respuestas no se dibuja.
    if (total === 0) return []
    // Porcentajes enteros del mes.
    return [{ month, promotores: (100 * promoters) / total, pasivos: (100 * passives) / total, detractores: (100 * detractors) / total, nps: (100 * (promoters - detractors)) / total }]
  // Cierre de flatMap.
  })
// Cierre de buildNps.
}

// Orden del embudo, de arriba hacia abajo.
export const PIPELINE_STAGES: PipelineStage[] = ['Prospecto', 'Calificado', 'Propuesta', 'Negociación']

// Pipeline abierto al cierre del período, por etapa.
export function buildPipeline(data: DashboardData, filters: DashboardFilters): { stage: PipelineStage; value: number }[] {
  // Último mes del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Filas del último mes.
  const rows = filterMarketRows(data.markets, filters.market, [current[current.length - 1]])
  // Suma por etapa; si no hay filas devuelve una lista vacía para mostrar el estado vacío.
  return rows.length === 0 ? [] : PIPELINE_STAGES.map((stage) => ({ stage, value: rows.reduce((total, row) => total + row.pipeline[stage], 0) }))
// Cierre de buildPipeline.
}

// Personas por área al cierre del período, de la más grande a la más chica.
export function buildHeadcount(data: DashboardData, filters: DashboardFilters): { area: Area; value: number }[] {
  // Último mes del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Fila de la empresa de ese mes.
  const row = data.company.find((item) => item.month === current[current.length - 1])
  // Sin fila, lista vacía.
  if (!row) return []
  // Convierte el objeto en filas y las ordena.
  return (Object.entries(row.headcount) as [Area, number][]).map(([area, value]) => ({ area, value })).sort((a, b) => b.value - a.value)
// Cierre de buildHeadcount.
}

// Fila del mapa de calor de cohortes.
export type CohortRow = { cohort: string; size: number; retention: (number | null)[] }

// Cohortes del mercado elegido; con «Todos» suma los mercados del mismo trimestre.
export function buildCohorts(data: DashboardData, filters: DashboardFilters): CohortRow[] {
  // Cohortes del mercado elegido.
  const cohorts = data.cohorts.filter((item) => filters.market === 'TODOS' || item.market === filters.market)
  // Agrupa por trimestre.
  const byQuarter = new Map<string, { size: number; active: (number | null)[] }>()
  // Recorre las cohortes.
  for (const item of cohorts) {
    // Grupo existente o uno nuevo con ceros.
    const group = byQuarter.get(item.cohort) ?? { size: 0, active: item.active.map(() => 0) }
    // Suma el tamaño.
    group.size += item.size
    // Suma los activos; si algún mercado aún no llega a ese mes, el punto queda sin medir.
    group.active = group.active.map((value, index) => (value === null || item.active[index] === null ? null : value + (item.active[index] ?? 0)))
    // Guarda el grupo.
    byQuarter.set(item.cohort, group)
  // Cierre del recorrido.
  }
  // Ordena por trimestre y convierte activos en porcentaje de retención.
  return [...byQuarter.entries()]
    // Del trimestre más antiguo al más reciente.
    .sort(([a], [b]) => a.localeCompare(b))
    // Calcula la retención de cada punto.
    .map(([cohort, group]) => ({ cohort, size: group.size, retention: group.active.map((value) => (value === null || group.size === 0 ? null : value / group.size)) }))
// Cierre de buildCohorts.
}

// Fila de la tabla por mercado.
export type MarketTableRow = { market: MarketCode; mrr: number | null; mrrGrowth: number | null; newMrrAttainment: number | null; churn: number | null; nrr: number | null; nps: number | null; cac: number | null; ltvCac: number | null; sla: number | null }

// Una fila por mercado con los KPI comparables; ignora el filtro de mercado a propósito para poder comparar.
export function buildMarketTable(data: DashboardData, filters: DashboardFilters): MarketTableRow[] {
  // Meses del período.
  const { current } = getPeriodMonths(data, filters.months)
  // Solo mercados con al menos una fila en el período.
  return MARKET_ORDER.filter((market) => data.markets.some((row) => row.market === market && current.includes(row.month))).map((market) => {
    // KPI del mercado.
    const values = computeKpis(data, market, current)
    // Fila de la tabla.
    return { market, mrr: values.arr === null ? null : values.arr / 12, mrrGrowth: values.mrrGrowth, newMrrAttainment: values.newMrrAttainment, churn: values.churn, nrr: values.nrr, nps: values.nps, cac: values.cac, ltvCac: values.ltvCac, sla: values.sla }
  // Cierre del map.
  })
// Cierre de buildMarketTable.
}
