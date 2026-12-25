// Fechas: sumar meses y saber el trimestre.
import { addMonths, quarterOf } from '../shared/months'
// Generador aleatorio con semilla y ruido alrededor de 1.
import { createRandom, jitter } from './random'
// Tipos de las filas que se generan.
import type { Area, Cohort, CompanyMonth, DashboardData, MarketCode, MarketMonth, PipelineStage } from './types'

// Primer mes con datos: diciembre de 2023.
export const FIRST_MONTH = '2023-12'
// Último mes cerrado: noviembre de 2026 (diciembre aún está en curso).
export const LAST_CLOSED_MONTH = '2026-11'
// Total de meses generados (36 = tres años).
export const MONTH_COUNT = 36

// Parámetros que dan carácter a cada mercado.
type MarketConfig = {
  // Código del mercado.
  code: MarketCode
  // Mes (índice desde FIRST_MONTH) en que la empresa empezó a vender allí.
  launchIndex: number
  // MRR al empezar el primer mes de datos.
  startMrr: number
  // Clientes al empezar el primer mes de datos.
  startCustomers: number
  // Clientes nuevos por mes al arrancar.
  baseNewCustomers: number
  // Crecimiento mensual del volumen de clientes nuevos.
  newCustomerGrowth: number
  // MRR promedio de un cliente nuevo.
  arpaNew: number
  // Costo de ventas y marketing por cliente nuevo.
  costPerNewCustomer: number
  // Gasto fijo mensual de marca en el mercado.
  fixedMarketing: number
  // Churn mensual de clientes al principio y al final de la serie.
  churnFrom: number
  // Churn al final de la serie, cuando el producto ya maduró.
  churnTo: number
  // Peso de promotores en la encuesta NPS.
  promoterShare: number
  // Peso de detractores en la encuesta NPS.
  detractorShare: number
  // Porcentaje de tickets que suelen resolverse dentro del plazo.
  slaRate: number
// Cierre de MarketConfig.
}

// Mercados de la empresa ficticia: Ecuador es el original y México el más nuevo.
const MARKET_CONFIGS: MarketConfig[] = [
  // Ecuador: el mercado más maduro.
  { code: 'EC', launchIndex: 0, startMrr: 118_000, startCustomers: 470, baseNewCustomers: 34, newCustomerGrowth: 0.008, arpaNew: 255, costPerNewCustomer: 1_650, fixedMarketing: 9_000, churnFrom: 0.03, churnTo: 0.021, promoterShare: 0.55, detractorShare: 0.14, slaRate: 0.955 },
  // Colombia: segundo mercado, crece rápido.
  { code: 'CO', launchIndex: 0, startMrr: 74_000, startCustomers: 310, baseNewCustomers: 30, newCustomerGrowth: 0.012, arpaNew: 240, costPerNewCustomer: 1_850, fixedMarketing: 8_000, churnFrom: 0.034, churnTo: 0.024, promoterShare: 0.5, detractorShare: 0.16, slaRate: 0.945 },
  // Perú: abrió en junio de 2024.
  { code: 'PE', launchIndex: 6, startMrr: 0, startCustomers: 0, baseNewCustomers: 14, newCustomerGrowth: 0.035, arpaNew: 225, costPerNewCustomer: 2_100, fixedMarketing: 6_000, churnFrom: 0.045, churnTo: 0.028, promoterShare: 0.47, detractorShare: 0.18, slaRate: 0.935 },
  // México: abrió en abril de 2026, todavía caro de adquirir clientes.
  { code: 'MX', launchIndex: 28, startMrr: 0, startCustomers: 0, baseNewCustomers: 12, newCustomerGrowth: 0.06, arpaNew: 290, costPerNewCustomer: 3_400, fixedMarketing: 14_000, churnFrom: 0.055, churnTo: 0.04, promoterShare: 0.42, detractorShare: 0.22, slaRate: 0.9 },
// Cierre de la lista de mercados.
]

// Reparto del pipeline abierto entre etapas (las tempranas pesan más).
const PIPELINE_SPLIT: Record<PipelineStage, number> = { Prospecto: 0.38, Calificado: 0.29, Propuesta: 0.21, Negociación: 0.12 }

// Personas por área al empezar y crecimiento mensual de cada área.
const AREA_PLAN: Record<Area, { start: number; growth: number }> = {
  // El equipo más grande.
  Ingeniería: { start: 32, growth: 0.016 },
  // Diseño y producto crecen con ingeniería.
  'Producto y diseño': { start: 8, growth: 0.014 },
  // Crece con los mercados nuevos.
  'Ventas y marketing': { start: 24, growth: 0.015 },
  // Crece con la base de clientes.
  'Soporte y operaciones': { start: 14, growth: 0.016 },
  // Crece poco.
  Administración: { start: 7, growth: 0.007 },
// Cierre del plan de áreas.
}

// Interpola entre `from` y `to` según `progress` (0 a 1).
function lerp(from: number, to: number, progress: number): number {
  // Avanza en línea recta del primer valor al segundo.
  return from + (to - from) * progress
// Cierre de lerp.
}

// Redondea dinero a dólares enteros.
function dollars(value: number): number {
  // Math.round evita centavos que no aportan nada en un tablero ejecutivo.
  return Math.round(value)
// Cierre de dollars.
}

// Genera los meses de un mercado: simula clientes y MRR mes a mes.
function generateMarket(config: MarketConfig): MarketMonth[] {
  // Cada mercado tiene su propia semilla para que sus datos no dependan del resto.
  const random = createRandom(config.code.charCodeAt(0) * 1000 + config.code.charCodeAt(1))
  // Filas que se van acumulando.
  const rows: MarketMonth[] = []
  // MRR vigente; arranca con el valor inicial del mercado.
  let mrr = config.startMrr
  // Clientes vigentes.
  let customers = config.startCustomers
  // Recorre los 36 meses.
  for (let index = 0; index < MONTH_COUNT; index += 1) {
    // Antes del lanzamiento el mercado no existe: no hay fila.
    if (index < config.launchIndex) continue
    // Meses desde que se abrió el mercado.
    const monthsLive = index - config.launchIndex
    // Los mercados nuevos tardan unos seis meses en llegar a su ritmo de ventas.
    const ramp = config.startCustomers > 0 ? 1 : Math.min(1, (monthsLive + 1) / 6)
    // Volumen esperado de clientes nuevos este mes.
    const expectedNew = config.baseNewCustomers * Math.pow(1 + config.newCustomerGrowth, monthsLive) * ramp
    // Clientes nuevos reales, con ruido.
    const newCustomers = Math.max(1, Math.round(expectedNew * jitter(random, 0.18)))
    // El precio sube un poco cada mes.
    const arpaNew = config.arpaNew * (1 + 0.004 * index)
    // MRR de los clientes nuevos.
    const newMrr = dollars(newCustomers * arpaNew * jitter(random, 0.06))
    // Churn de este mes: baja con el tiempo y es mayor en los primeros meses de un mercado.
    const churnRate = lerp(config.churnFrom, config.churnTo, index / (MONTH_COUNT - 1)) * (monthsLive < 6 ? 1.4 : 1) * jitter(random, 0.22)
    // Clientes que se van (ninguno si aún no hay clientes).
    const churnedCustomers = Math.round(customers * churnRate)
    // MRR promedio por cliente al empezar el mes.
    const arpa = customers > 0 ? mrr / customers : 0
    // MRR que se pierde con esos clientes.
    const churnedMrr = dollars(churnedCustomers * arpa * jitter(random, 0.1))
    // Clientes que amplían su plan.
    const expansionMrr = dollars(mrr * 0.014 * jitter(random, 0.3))
    // Clientes que reducen su plan.
    const contractionMrr = dollars(mrr * 0.005 * jitter(random, 0.35))
    // MRR al cerrar el mes.
    const mrrEnd = mrr + newMrr + expansionMrr - contractionMrr - churnedMrr
    // Clientes al cerrar el mes.
    const customersEnd = customers + newCustomers - churnedCustomers
    // Ingresos por implementación de los clientes nuevos.
    const servicesRevenue = dollars(newCustomers * 420 * jitter(random, 0.2))
    // Costo de servir: nube y soporte sobre la suscripción, más el 70 % de los servicios.
    const cogs = dollars(mrrEnd * 0.235 * jitter(random, 0.06) + servicesRevenue * 0.7)
    // Gasto comercial: costo por cliente nuevo más el gasto fijo de marca.
    const salesMarketingSpend = dollars(newCustomers * config.costPerNewCustomer * jitter(random, 0.12) + config.fixedMarketing)
    // Meta de MRR nuevo: lo esperado más un 8 % de ambición, redondeado a 500.
    const newMrrTarget = Math.round((expectedNew * arpaNew * 1.08) / 500) * 500
    // Respuestas a la encuesta NPS: cerca del 9 % de los clientes.
    const responses = Math.max(3, Math.round(customersEnd * 0.09))
    // La satisfacción mejora un poco con el tiempo.
    const promoterShare = Math.min(0.75, config.promoterShare + index * 0.002) * jitter(random, 0.06)
    // Los detractores bajan un poco con el tiempo.
    const detractorShare = Math.max(0.05, config.detractorShare - index * 0.001) * jitter(random, 0.15)
    // Promotores de este mes.
    const npsPromoters = Math.round(responses * promoterShare)
    // Detractores de este mes.
    const npsDetractors = Math.round(responses * detractorShare)
    // El resto son pasivos.
    const npsPassives = Math.max(0, responses - npsPromoters - npsDetractors)
    // Tickets de soporte: crecen con la base de clientes.
    const ticketsTotal = Math.max(5, Math.round(customersEnd * 0.55 * jitter(random, 0.12)))
    // Tickets en plazo: el porcentaje del mercado con ruido y un tope de 100 %.
    const ticketsInSla = Math.min(ticketsTotal, Math.round(ticketsTotal * Math.min(0.995, config.slaRate * jitter(random, 0.025))))
    // Pipeline abierto: entre 2,4 y 3,6 veces la meta del próximo trimestre.
    const pipelineTotal = newMrrTarget * 3 * 1.04 * (3 * jitter(random, 0.2))
    // Reparte el total entre etapas.
    const pipeline = Object.fromEntries(
      // Cada etapa recibe su parte con algo de ruido.
      Object.entries(PIPELINE_SPLIT).map(([stage, share]) => [stage, dollars(pipelineTotal * share * jitter(random, 0.1))]),
    // Cierre de fromEntries; se afirma el tipo porque Object.fromEntries pierde las claves.
    ) as Record<PipelineStage, number>
    // Guarda la fila del mes.
    rows.push({
      // Mes de la fila.
      month: addMonths(FIRST_MONTH, index),
      // Mercado de la fila.
      market: config.code,
      // MRR al empezar.
      mrrStart: dollars(mrr),
      // Movimientos del MRR.
      newMrr,
      // Expansión.
      expansionMrr,
      // Contracción.
      contractionMrr,
      // Churn en dinero.
      churnedMrr,
      // Clientes al empezar.
      customersStart: customers,
      // Clientes nuevos.
      newCustomers,
      // Clientes perdidos.
      churnedCustomers,
      // Servicios.
      servicesRevenue,
      // Costo de servir.
      cogs,
      // Gasto comercial.
      salesMarketingSpend,
      // Meta del mes.
      newMrrTarget,
      // Encuesta NPS.
      npsPromoters,
      // Pasivos.
      npsPassives,
      // Detractores.
      npsDetractors,
      // Soporte.
      ticketsTotal,
      // Soporte en plazo.
      ticketsInSla,
      // Pipeline por etapa.
      pipeline,
    // Cierre de la fila.
    })
    // El MRR de cierre es el de inicio del mes siguiente.
    mrr = mrrEnd
    // Igual con los clientes.
    customers = customersEnd
  // Cierre del recorrido de meses.
  }
  // Devuelve todas las filas del mercado.
  return rows
// Cierre de generateMarket.
}

// Genera los meses de la empresa: gastos centrales, caja y personas.
function generateCompany(markets: MarketMonth[]): CompanyMonth[] {
  // Semilla fija para la empresa.
  const random = createRandom(2026)
  // Filas de la empresa.
  const rows: CompanyMonth[] = []
  // Caja al empezar diciembre de 2023.
  let cash = 4_300_000
  // Recorre los meses.
  for (let index = 0; index < MONTH_COUNT; index += 1) {
    // Mes de esta vuelta.
    const month = addMonths(FIRST_MONTH, index)
    // Filas de todos los mercados en ese mes.
    const monthRows = markets.filter((row) => row.month === month)
    // Ingresos del mes: suscripción (MRR de cierre) más servicios.
    const revenue = monthRows.reduce((sum, row) => sum + row.mrrStart + row.newMrr + row.expansionMrr - row.contractionMrr - row.churnedMrr + row.servicesRevenue, 0)
    // Costos de los mercados: servir más vender.
    const marketCosts = monthRows.reduce((sum, row) => sum + row.cogs + row.salesMarketingSpend, 0)
    // Ingeniería y producto crecen 1,8 % al mes.
    const rdSpend = dollars(195_000 * Math.pow(1.018, index) * jitter(random, 0.04))
    // Administración crece 0,7 % al mes y sube en el mes de la ronda por gastos legales.
    const gaSpend = dollars(58_000 * Math.pow(1.007, index) * jitter(random, 0.05) + (index === 15 ? 45_000 : 0))
    // Ronda de inversión Serie A en marzo de 2025.
    const fundingInflow = index === 15 ? 4_500_000 : 0
    // Personas por área: crecen con su ritmo y se redondean.
    const headcount = Object.fromEntries(
      // Cada área aplica su crecimiento compuesto.
      Object.entries(AREA_PLAN).map(([area, plan]) => [area, Math.round(plan.start * Math.pow(1 + plan.growth, index) * jitter(random, 0.015))]),
    // Cierre de fromEntries.
    ) as Record<Area, number>
    // Salidas del mes: entre 0 y 4, más probables en la mitad.
    const exits = Math.round(random() * 2 + random() * 2)
    // Disponibilidad: casi siempre sobre 99,9 %, con dos meses de incidentes.
    const uptime = index === 9 || index === 31 ? 0.9971 + random() * 0.0008 : 0.9991 + random() * 0.0008
    // Guarda la fila.
    rows.push({ month, rdSpend, gaSpend, fundingInflow, cashStart: dollars(cash), headcount, exits, uptime })
    // Caja al cierre: entra el ingreso y la inversión, sale todo el gasto.
    cash = cash + revenue + fundingInflow - marketCosts - rdSpend - gaSpend
  // Cierre del recorrido.
  }
  // Devuelve las filas de la empresa.
  return rows
// Cierre de generateCompany.
}

// Arma cohortes trimestrales con los clientes nuevos reales y una curva de supervivencia.
function generateCohorts(markets: MarketMonth[]): Cohort[] {
  // Semilla fija para las cohortes.
  const random = createRandom(77)
  // Meses de vida a los que se mide la retención.
  const checkpoints = [0, 3, 6, 9, 12]
  // Agrupa los clientes nuevos por mercado y trimestre.
  const groups = new Map<string, { market: MarketCode; cohort: string; size: number; lastMonth: string; churn: number }>()
  // Recorre todas las filas de mercado.
  for (const row of markets) {
    // Trimestre de la fila.
    const cohort = quarterOf(row.month)
    // Clave única por mercado y trimestre.
    const key = `${row.market}|${cohort}`
    // Busca o crea el grupo.
    const group = groups.get(key) ?? { market: row.market, cohort, size: 0, lastMonth: row.month, churn: 0 }
    // Suma los clientes nuevos.
    group.size += row.newCustomers
    // Guarda el último mes visto del trimestre.
    group.lastMonth = row.month
    // Usa el churn real del mercado en ese momento como base de la curva.
    group.churn = row.customersStart > 0 ? row.churnedCustomers / row.customersStart : 0.05
    // Actualiza el mapa.
    groups.set(key, group)
  // Cierre del recorrido.
  }
  // Convierte cada grupo en una cohorte con su curva.
  return [...groups.values()]
    // Solo cohortes desde 2024 y con el trimestre ya cerrado (su último mes es marzo, junio, septiembre o diciembre).
    .filter((group) => group.cohort >= '2024-T1' && Number(group.lastMonth.slice(5)) % 3 === 0)
    // Calcula los activos en cada punto de control.
    .map((group) => ({
      // Trimestre.
      cohort: group.cohort,
      // Mercado.
      market: group.market,
      // Tamaño inicial.
      size: group.size,
      // Activos a los 0, 3, 6, 9 y 12 meses.
      active: checkpoints.map((months) => {
        // Al cierre del trimestre de alta siguen todos: es el 100 % de la cohorte.
        if (months === 0) return group.size
        // Si ese momento cae después del último mes cerrado, todavía no se puede medir.
        if (addMonths(group.lastMonth, months) > LAST_CLOSED_MONTH) return null
        // Los primeros tres meses pierden más clientes (onboarding); luego la curva se aplana.
        const survival = Math.pow(1 - group.churn * 1.5, Math.min(months, 3)) * Math.pow(1 - group.churn * 0.85, Math.max(0, months - 3))
        // Clientes activos con un poco de ruido, nunca más que el tamaño.
        return Math.min(group.size, Math.round(group.size * survival * jitter(random, 0.02)))
      // Cierre del cálculo de un punto.
      }),
    // Cierre del map.
    }))
// Cierre de generateCohorts.
}

// Genera todo el conjunto de datos simulados; es determinista, así que las pruebas siempre ven lo mismo.
export function generateMockData(): DashboardData {
  // Filas de todos los mercados.
  const markets = MARKET_CONFIGS.flatMap(generateMarket)
  // Devuelve el paquete completo.
  return {
    // Mercados.
    markets,
    // Empresa.
    company: generateCompany(markets),
    // Cohortes.
    cohorts: generateCohorts(markets),
    // Último mes cerrado.
    lastClosedMonth: LAST_CLOSED_MONTH,
  // Cierre del objeto.
  }
// Cierre de generateMockData.
}
