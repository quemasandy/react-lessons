// Códigos de los mercados donde opera la empresa ficticia.
export type MarketCode = 'EC' | 'CO' | 'PE' | 'MX'

// Áreas de la empresa para contar personas.
export type Area = 'Ingeniería' | 'Producto y diseño' | 'Ventas y marketing' | 'Soporte y operaciones' | 'Administración'

// Etapas del embudo comercial, de la más temprana a la más avanzada.
export type PipelineStage = 'Prospecto' | 'Calificado' | 'Propuesta' | 'Negociación'

// Lo que pasó en un mercado durante un mes; todas las cifras de dinero están en dólares.
export type MarketMonth = {
  // Mes en formato «AAAA-MM».
  month: string
  // Mercado al que pertenece la fila.
  market: MarketCode
  // Ingreso recurrente mensual al empezar el mes.
  mrrStart: number
  // MRR que aportaron los clientes nuevos.
  newMrr: number
  // MRR extra de clientes que ampliaron su plan.
  expansionMrr: number
  // MRR perdido por clientes que bajaron de plan.
  contractionMrr: number
  // MRR perdido por clientes que se fueron.
  churnedMrr: number
  // Clientes activos al empezar el mes.
  customersStart: number
  // Clientes que firmaron en el mes.
  newCustomers: number
  // Clientes que cancelaron en el mes.
  churnedCustomers: number
  // Ingresos no recurrentes por implementación y capacitación.
  servicesRevenue: number
  // Costo directo de servir a los clientes (nube, soporte, implementación).
  cogs: number
  // Gasto de ventas y marketing del mercado.
  salesMarketingSpend: number
  // Meta de MRR nuevo del mes.
  newMrrTarget: number
  // Respuestas de 9 o 10 en la encuesta NPS.
  npsPromoters: number
  // Respuestas de 7 u 8.
  npsPassives: number
  // Respuestas de 0 a 6.
  npsDetractors: number
  // Tickets de soporte recibidos.
  ticketsTotal: number
  // Tickets resueltos dentro del plazo comprometido (SLA).
  ticketsInSla: number
  // MRR potencial del pipeline abierto al cierre del mes, por etapa.
  pipeline: Record<PipelineStage, number>
// Cierre de MarketMonth.
}

// Lo que pasó en la empresa entera durante un mes (no se reparte por mercado).
export type CompanyMonth = {
  // Mes en formato «AAAA-MM».
  month: string
  // Gasto de ingeniería y producto.
  rdSpend: number
  // Gasto de administración (finanzas, legal, oficina).
  gaSpend: number
  // Dinero que entró por inversión (ronda de financiamiento) en el mes.
  fundingInflow: number
  // Caja al empezar el mes.
  cashStart: number
  // Personas en la empresa al cierre del mes, por área.
  headcount: Record<Area, number>
  // Personas que salieron de la empresa en el mes.
  exits: number
  // Porcentaje del tiempo que la plataforma estuvo disponible (0 a 1).
  uptime: number
// Cierre de CompanyMonth.
}

// Retención de una cohorte de clientes: los que empezaron en el mismo trimestre.
export type Cohort = {
  // Trimestre de alta, por ejemplo «2025-T1».
  cohort: string
  // Mercado de la cohorte.
  market: MarketCode
  // Clientes que empezaron en ese trimestre.
  size: number
  // Clientes que siguen activos a los 0, 3, 6, 9 y 12 meses; null si aún no pasó ese tiempo.
  active: (number | null)[]
// Cierre de Cohort.
}

// Todo lo que devuelve la API simulada.
export type DashboardData = {
  // Filas por mercado y mes.
  markets: MarketMonth[]
  // Filas de toda la empresa por mes.
  company: CompanyMonth[]
  // Cohortes de clientes.
  cohorts: Cohort[]
  // Último mes cerrado con datos, en formato «AAAA-MM».
  lastClosedMonth: string
// Cierre de DashboardData.
}
