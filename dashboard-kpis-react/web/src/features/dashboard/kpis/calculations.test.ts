// API de pruebas de Vitest.
import { describe, expect, it } from 'vitest'
// Datos simulados completos.
import { generateMockData } from '../../../data/generateMockData'
// Tipos para construir datos a mano.
import type { CompanyMonth, DashboardData, MarketMonth } from '../../../data/types'
// Funciones que se prueban.
import { buildKpiSummaries, computeKpis, getPeriodMonths, getStatus, mrrEnd } from './calculations'
// Fichas para contar las tarjetas.
import { KPI_DEFINITIONS } from './definitions'

// Fila de mercado con valores redondos; cada prueba cambia solo lo que necesita.
function marketRow(overrides: Partial<MarketMonth> = {}): MarketMonth {
  // Valores base fáciles de calcular a mano.
  return { month: '2026-11', market: 'EC', mrrStart: 10_000, newMrr: 1_000, expansionMrr: 500, contractionMrr: 200, churnedMrr: 300, customersStart: 100, newCustomers: 10, churnedCustomers: 2, servicesRevenue: 1_000, cogs: 3_000, salesMarketingSpend: 20_000, newMrrTarget: 1_000, npsPromoters: 6, npsPassives: 2, npsDetractors: 2, ticketsTotal: 50, ticketsInSla: 45, pipeline: { Prospecto: 4_000, Calificado: 3_000, Propuesta: 2_000, Negociación: 1_000 }, ...overrides }
// Cierre de marketRow.
}

// Fila de empresa con valores redondos.
function companyRow(overrides: Partial<CompanyMonth> = {}): CompanyMonth {
  // Gastos que, junto con la fila de mercado, dan un burn conocido.
  return { month: '2026-11', rdSpend: 5_000, gaSpend: 2_000, fundingInflow: 0, cashStart: 100_000, headcount: { Ingeniería: 5, 'Producto y diseño': 1, 'Ventas y marketing': 2, 'Soporte y operaciones': 1, Administración: 1 }, exits: 1, uptime: 0.9995, ...overrides }
// Cierre de companyRow.
}

// Paquete de datos de un solo mes.
function oneMonth(market: Partial<MarketMonth> = {}, company: Partial<CompanyMonth> = {}): DashboardData {
  // Un mercado, una empresa, sin cohortes.
  return { markets: [marketRow(market)], company: [companyRow(company)], cohorts: [], lastClosedMonth: '2026-11' }
// Cierre de oneMonth.
}

// Pruebas de las fórmulas.
describe('computeKpis', () => {
  // El puente de MRR suma y resta lo que corresponde.
  it('calcula el MRR de cierre con el puente', () => {
    // 10 000 + 1 000 + 500 − 200 − 300 = 11 000.
    expect(mrrEnd(marketRow())).toBe(11_000)
  // Cierre de la prueba.
  })

  // Fórmulas básicas de un mes.
  it('aplica las fórmulas de CAC, churn, NPS, SLA y ARR', () => {
    // Calcula con el mes de ejemplo.
    const kpis = computeKpis(oneMonth(), 'TODOS', ['2026-11'])
    // ARR = 11 000 × 12.
    expect(kpis.arr).toBe(132_000)
    // CAC = 20 000 ÷ 10 clientes.
    expect(kpis.cac).toBe(2_000)
    // Churn = 2 ÷ 100.
    expect(kpis.churn).toBeCloseTo(0.02)
    // NPS = (6 − 2) ÷ 10 × 100.
    expect(kpis.nps).toBeCloseTo(40)
    // SLA = 45 ÷ 50.
    expect(kpis.sla).toBeCloseTo(0.9)
    // Cumplimiento = 1 000 ÷ 1 000.
    expect(kpis.newMrrAttainment).toBe(1)
    // Cobertura = 10 000 ÷ (1 000 × 3).
    expect(kpis.pipelineCoverage).toBeCloseTo(3.333, 2)
  // Cierre de la prueba.
  })

  // Burn y runway.
  it('calcula el burn y el runway con la caja de cierre', () => {
    // Ingresos 12 000; gastos 3 000 + 20 000 + 5 000 + 2 000 = 30 000; burn 18 000.
    const kpis = computeKpis(oneMonth(), 'TODOS', ['2026-11'])
    // Burn del mes.
    expect(kpis.netBurn).toBe(18_000)
    // Caja al cierre: 100 000 − 18 000.
    expect(kpis.cash).toBe(82_000)
    // Runway: 82 000 ÷ 18 000.
    expect(kpis.runway).toBeCloseTo(4.56, 2)
  // Cierre de la prueba.
  })

  // Empresa rentable.
  it('marca el runway como infinito cuando no hay burn', () => {
    // Gasto comercial casi nulo: los ingresos superan los gastos.
    const kpis = computeKpis(oneMonth({ salesMarketingSpend: 0 }), 'TODOS', ['2026-11'])
    // Infinito se muestra como «Rentable».
    expect(kpis.runway).toBe(Number.POSITIVE_INFINITY)
  // Cierre de la prueba.
  })

  // Mercado recién abierto.
  it('no inventa crecimiento ni churn en un mercado que empieza en cero', () => {
    // Sin MRR ni clientes al inicio.
    const kpis = computeKpis(oneMonth({ mrrStart: 0, customersStart: 0, churnedCustomers: 0, churnedMrr: 0 }), 'TODOS', ['2026-11'])
    // Crecimiento desde cero no tiene sentido.
    expect(kpis.mrrGrowth).toBeNull()
    // Sin clientes al inicio no hay tasa de churn.
    expect(kpis.churn).toBeNull()
  // Cierre de la prueba.
  })

  // Filtro de mercado.
  it('devuelve null para un mercado sin filas', () => {
    // México no tiene filas en estos datos.
    const kpis = computeKpis(oneMonth(), 'MX', ['2026-11'])
    // Sin MRR.
    expect(kpis.arr).toBeNull()
    // Pero los KPI de empresa siguen calculándose.
    expect(kpis.headcount).toBe(10)
  // Cierre de la prueba.
  })
// Cierre del grupo.
})

// Pruebas de la situación frente a la meta.
describe('getStatus', () => {
  // KPI que conviene que suba.
  it('juzga un KPI de «más es mejor»', () => {
    // LTV/CAC 3,2 con meta 3: en meta.
    expect(getStatus('ltvCac', 3.2)).toBe('en-meta')
    // 2,7 está dentro de la tolerancia de 0,5.
    expect(getStatus('ltvCac', 2.7)).toBe('riesgo')
    // 2,0 está lejos.
    expect(getStatus('ltvCac', 2)).toBe('fuera')
  // Cierre de la prueba.
  })

  // KPI que conviene que baje.
  it('juzga un KPI de «menos es mejor»', () => {
    // Churn de 2 % con meta máxima de 2,5 %: en meta.
    expect(getStatus('churn', 0.02)).toBe('en-meta')
    // 2,8 % está dentro de la tolerancia.
    expect(getStatus('churn', 0.028)).toBe('riesgo')
    // 4 % está fuera.
    expect(getStatus('churn', 0.04)).toBe('fuera')
  // Cierre de la prueba.
  })

  // Sin meta o sin valor.
  it('no juzga sin meta o sin valor', () => {
    // La caja no tiene meta.
    expect(getStatus('cash', 1_000_000)).toBe('sin-meta')
    // Sin valor.
    expect(getStatus('churn', null)).toBe('sin-meta')
  // Cierre de la prueba.
  })
// Cierre del grupo.
})

// Pruebas con los datos simulados completos.
describe('datos simulados', () => {
  // Datos generados una vez para todo el grupo.
  const data = generateMockData()

  // Determinismo.
  it('genera siempre los mismos datos', () => {
    // Dos generaciones dan lo mismo gracias a la semilla.
    expect(generateMockData()).toEqual(data)
  // Cierre de la prueba.
  })

  // Períodos.
  it('compara con el período anterior solo si hay historia', () => {
    // 12 meses: hay 24 meses previos disponibles.
    expect(getPeriodMonths(data, 12).previous).toHaveLength(12)
    // 24 meses: el período anterior empezaría antes de los datos.
    expect(getPeriodMonths(data, 24).previous).toBeNull()
    // El período termina en el último mes cerrado.
    expect(getPeriodMonths(data, 3).current).toEqual(['2026-09', '2026-10', '2026-11'])
  // Cierre de la prueba.
  })

  // Todas las tarjetas tienen valor con todos los mercados.
  it('calcula un valor para cada tarjeta', () => {
    // Resúmenes del último semestre.
    const summaries = buildKpiSummaries(data, { months: 6, market: 'TODOS' })
    // Una por ficha.
    expect(summaries).toHaveLength(KPI_DEFINITIONS.length)
    // Ninguna sin valor.
    expect(summaries.filter((summary) => summary.value === null)).toEqual([])
  // Cierre de la prueba.
  })

  // México abrió en abril de 2026.
  it('deja sin crecimiento a México cuando el período empieza antes de su lanzamiento', () => {
    // Con 12 meses el período empieza en diciembre de 2025.
    const summaries = buildKpiSummaries(data, { months: 12, market: 'MX' })
    // Crecimiento del MRR.
    const growth = summaries.find((summary) => summary.id === 'mrrGrowth')
    // No hay MRR al inicio del período para comparar.
    expect(growth?.value).toBeNull()
  // Cierre de la prueba.
  })
// Cierre del grupo.
})
