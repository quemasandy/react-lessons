// Fechas: lista de meses de un período y suma de meses.
import { addMonths, monthsEndingAt } from '../../../shared/months'
// Tipos de los datos simulados.
import type { CompanyMonth, DashboardData, MarketMonth } from '../../../data/types'
// Tipos de filtros y KPI.
import type { DashboardFilters, KpiId, KpiStatus, KpiSummary, MarketFilter } from '../types'
// Fichas con meta y tolerancia.
import { KPI_DEFINITIONS, getDefinition } from './definitions'

// Valores de todos los KPI para un conjunto de meses; null cuando no se pueden calcular.
export type KpiValues = Record<KpiId, number | null>

// Suma una propiedad numérica de una lista de filas.
function sumBy<T>(rows: T[], pick: (row: T) => number): number {
  // reduce acumula desde cero.
  return rows.reduce((total, row) => total + pick(row), 0)
// Cierre de sumBy.
}

// Divide y devuelve null si el divisor es cero, para no mostrar «Infinity» ni «NaN».
function safeDivide(numerator: number, denominator: number): number | null {
  // Sin divisor no hay resultado.
  return denominator === 0 ? null : numerator / denominator
// Cierre de safeDivide.
}

// MRR al cierre de un mes: inicio más altas y expansión, menos contracción y bajas.
export function mrrEnd(row: MarketMonth): number {
  // Fórmula del puente de MRR.
  return row.mrrStart + row.newMrr + row.expansionMrr - row.contractionMrr - row.churnedMrr
// Cierre de mrrEnd.
}

// Clientes al cierre de un mes.
function customersEnd(row: MarketMonth): number {
  // Clientes al empezar más nuevos menos perdidos.
  return row.customersStart + row.newCustomers - row.churnedCustomers
// Cierre de customersEnd.
}

// Filas del mercado elegido (o de todos) dentro de los meses indicados.
export function filterMarketRows(rows: MarketMonth[], market: MarketFilter, months: string[]): MarketMonth[] {
  // Un Set hace que buscar un mes sea instantáneo.
  const monthSet = new Set(months)
  // Conserva la fila si su mes está en el período y su mercado coincide.
  return rows.filter((row) => monthSet.has(row.month) && (market === 'TODOS' || row.market === market))
// Cierre de filterMarketRows.
}

// Burn neto de la empresa en un mes: todos los gastos menos todos los ingresos (los de todos los mercados).
function companyBurn(data: DashboardData, month: string): number | null {
  // Fila de la empresa para ese mes.
  const company = data.company.find((row) => row.month === month)
  // Sin fila no hay burn.
  if (!company) return null
  // Filas de todos los mercados en ese mes.
  const rows = data.markets.filter((row) => row.month === month)
  // Ingresos: suscripción más servicios.
  const revenue = sumBy(rows, (row) => mrrEnd(row) + row.servicesRevenue)
  // Gastos: servir, vender, construir y administrar.
  const costs = sumBy(rows, (row) => row.cogs + row.salesMarketingSpend) + company.rdSpend + company.gaSpend
  // Lo que se quema.
  return costs - revenue
// Cierre de companyBurn.
}

// Caja al cierre de un mes.
function cashEnd(data: DashboardData, month: string): number | null {
  // Fila de la empresa.
  const company = data.company.find((row) => row.month === month)
  // Burn de ese mes.
  const burn = companyBurn(data, month)
  // Si falta algo no se puede calcular.
  if (!company || burn === null) return null
  // Caja inicial más inversión menos lo quemado.
  return company.cashStart + company.fundingInflow - burn
// Cierre de cashEnd.
}

// Total de personas de una fila de empresa.
function totalHeadcount(row: CompanyMonth): number {
  // Suma los valores de todas las áreas.
  return Object.values(row.headcount).reduce((total, value) => total + value, 0)
// Cierre de totalHeadcount.
}

// Calcula todos los KPI de un mercado para un conjunto de meses consecutivos (del más antiguo al más reciente).
export function computeKpis(data: DashboardData, market: MarketFilter, months: string[]): KpiValues {
  // Último mes del período.
  const lastMonth = months[months.length - 1]
  // Filas de mercado del período.
  const rows = filterMarketRows(data.markets, market, months)
  // Filas de mercado del último mes.
  const lastRows = rows.filter((row) => row.month === lastMonth)
  // Filas del primer mes con datos del período (un mercado nuevo puede empezar a mitad).
  const firstRows = rows.filter((row) => row.month === months[0])
  // Filas de empresa del período.
  const companyRows = data.company.filter((row) => months.includes(row.month))
  // Fila de empresa del último mes.
  const lastCompany = companyRows.find((row) => row.month === lastMonth)

  // MRR al cierre del período.
  const mrr = lastRows.length > 0 ? sumBy(lastRows, mrrEnd) : null
  // MRR al empezar el período.
  const mrrAtStart = sumBy(firstRows, (row) => row.mrrStart)
  // Ingresos del período.
  const revenue = sumBy(rows, (row) => mrrEnd(row) + row.servicesRevenue)
  // Margen bruto del período.
  const grossMargin = safeDivide(revenue - sumBy(rows, (row) => row.cogs), revenue)
  // Churn promedio mensual de clientes.
  const churn = safeDivide(sumBy(rows, (row) => row.churnedCustomers), sumBy(rows, (row) => row.customersStart))
  // CAC del período.
  const cac = safeDivide(sumBy(rows, (row) => row.salesMarketingSpend), sumBy(rows, (row) => row.newCustomers))
  // Ingreso promedio por cliente al cierre (ARPA).
  const arpa = mrr === null ? null : safeDivide(mrr, sumBy(lastRows, customersEnd))
  // Valor de vida del cliente: lo que deja cada mes ÷ probabilidad de irse cada mes.
  const ltv = arpa !== null && grossMargin !== null && churn ? (arpa * grossMargin) / churn : null
  // MRR al empezar cada mes, sumado en el período.
  const startMrrSum = sumBy(rows, (row) => row.mrrStart)
  // Retención neta mensual promedio del período.
  const monthlyNrr = safeDivide(sumBy(rows, (row) => row.mrrStart + row.expansionMrr - row.contractionMrr - row.churnedMrr), startMrrSum)
  // Respuestas NPS del período.
  const npsResponses = sumBy(rows, (row) => row.npsPromoters + row.npsPassives + row.npsDetractors)
  // NPS del período.
  const nps = npsResponses === 0 ? null : (100 * sumBy(rows, (row) => row.npsPromoters - row.npsDetractors)) / npsResponses
  // Burn de los meses del período que tienen datos.
  const burns = months.map((month) => companyBurn(data, month)).filter((value): value is number => value !== null)
  // Burn de los últimos tres meses hasta el cierre del período, para el runway.
  const recentBurns = monthsEndingAt(lastMonth, 3).map((month) => companyBurn(data, month)).filter((value): value is number => value !== null)
  // Promedio de ese burn reciente.
  const recentBurn = recentBurns.length > 0 ? sumBy(recentBurns, (value) => value) / recentBurns.length : null
  // Caja al cierre.
  const cash = cashEnd(data, lastMonth)
  // Personas promedio en el período.
  const averageHeadcount = companyRows.length > 0 ? sumBy(companyRows, totalHeadcount) / companyRows.length : 0

  // Paquete con un valor por KPI.
  return {
    // ARR = MRR × 12.
    arr: mrr === null ? null : mrr * 12,
    // Crecimiento compuesto: hace falta MRR al inicio para comparar.
    mrrGrowth: mrr !== null && mrrAtStart > 0 ? Math.pow(mrr / mrrAtStart, 1 / months.length) - 1 : null,
    // Margen bruto.
    grossMargin,
    // Caja al cierre.
    cash,
    // Burn promedio del período.
    netBurn: burns.length > 0 ? sumBy(burns, (value) => value) / burns.length : null,
    // Runway: sin burn (empresa rentable) es infinito.
    runway: cash === null || recentBurn === null ? null : recentBurn <= 0 ? Number.POSITIVE_INFINITY : cash / recentBurn,
    // Cumplimiento de meta comercial.
    newMrrAttainment: safeDivide(sumBy(rows, (row) => row.newMrr), sumBy(rows, (row) => row.newMrrTarget)),
    // Pipeline abierto ÷ meta trimestral.
    pipelineCoverage: safeDivide(sumBy(lastRows, (row) => sumBy(Object.values(row.pipeline), (value) => value)), sumBy(lastRows, (row) => row.newMrrTarget * 3)),
    // CAC.
    cac,
    // LTV ÷ CAC.
    ltvCac: ltv !== null && cac ? ltv / cac : null,
    // Churn mensual.
    churn,
    // NRR llevada a 12 meses.
    nrr: monthlyNrr === null ? null : Math.pow(monthlyNrr, 12),
    // NPS.
    nps,
    // Personas al cierre.
    headcount: lastCompany ? totalHeadcount(lastCompany) : null,
    // Salidas anualizadas sobre el promedio de personas.
    attrition: averageHeadcount > 0 ? (sumBy(companyRows, (row) => row.exits) / averageHeadcount) * (12 / months.length) : null,
    // Tickets en plazo.
    sla: safeDivide(sumBy(rows, (row) => row.ticketsInSla), sumBy(rows, (row) => row.ticketsTotal)),
    // Disponibilidad promedio.
    uptime: companyRows.length > 0 ? sumBy(companyRows, (row) => row.uptime) / companyRows.length : null,
  // Cierre del paquete.
  }
// Cierre de computeKpis.
}

// Meses del período elegido y del período anterior de igual largo (null si ya no hay historia).
export function getPeriodMonths(data: DashboardData, months: number): { current: string[]; previous: string[] | null } {
  // Meses del período actual, terminando en el último mes cerrado.
  const current = monthsEndingAt(data.lastClosedMonth, months)
  // Primer mes con datos de la empresa.
  const firstMonth = data.company[0]?.month
  // Último mes del período anterior: justo antes del actual.
  const previousEnd = addMonths(current[0], -1)
  // Meses del período anterior.
  const previous = monthsEndingAt(previousEnd, months)
  // Si el período anterior empieza antes de que existan datos, no se compara.
  return { current, previous: firstMonth && previous[0] >= firstMonth ? previous : null }
// Cierre de getPeriodMonths.
}

// Decide si un valor cumple la meta, está cerca o fuera.
export function getStatus(id: KpiId, value: number | null): KpiStatus {
  // Ficha del KPI.
  const definition = getDefinition(id)
  // Sin meta o sin valor no hay juicio.
  if (definition.target === null || value === null) return 'sin-meta'
  // Distancia a la meta con signo: positiva cuando el valor es mejor que la meta.
  const margin = definition.direction === 'lower' ? definition.target - value : value - definition.target
  // Cumple o supera la meta.
  if (margin >= 0) return 'en-meta'
  // Está peor, pero dentro de la tolerancia.
  if (-margin <= definition.tolerance) return 'riesgo'
  // Está lejos de la meta.
  return 'fuera'
// Cierre de getStatus.
}

// Arma el resumen de todas las tarjetas para los filtros elegidos.
export function buildKpiSummaries(data: DashboardData, filters: DashboardFilters): KpiSummary[] {
  // Meses del período y del anterior.
  const { current, previous } = getPeriodMonths(data, filters.months)
  // Valores del período.
  const values = computeKpis(data, filters.market, current)
  // Valores del período anterior, si hay.
  const previousValues = previous ? computeKpis(data, filters.market, previous) : null
  // Valores de cada mes por separado, para los minigráficos.
  const monthly = current.map((month) => ({ month, values: computeKpis(data, filters.market, [month]) }))
  // Un resumen por ficha, en el mismo orden.
  return KPI_DEFINITIONS.map(({ id }) => ({
    // Identificador.
    id,
    // Valor del período.
    value: values[id],
    // Valor anterior.
    previous: previousValues ? previousValues[id] : null,
    // Situación frente a la meta.
    status: getStatus(id, values[id]),
    // Serie mensual; los infinitos (runway de un mes rentable) no se pueden dibujar.
    series: monthly.map(({ month, values: monthValues }) => ({ month, value: Number.isFinite(monthValues[id]) ? monthValues[id] : null })),
  // Cierre del map.
  }))
// Cierre de buildKpiSummaries.
}
