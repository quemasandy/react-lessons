// Tipos de los KPI.
import type { KpiDirection, KpiFormat, KpiId } from '../types'

// Secciones del tablero, en el orden en que se leen.
export type KpiSection = 'finanzas' | 'crecimiento' | 'personas'

// Ficha de un KPI: qué es, cómo se mide y qué meta tiene.
export type KpiDefinition = {
  // Identificador.
  id: KpiId
  // Nombre corto en la tarjeta.
  label: string
  // Sección donde aparece.
  section: KpiSection
  // Formato del valor.
  format: KpiFormat
  // Si conviene que suba o que baje.
  direction: KpiDirection
  // Meta; null si el KPI se observa pero no tiene meta.
  target: number | null
  // Margen alrededor de la meta que se considera «en riesgo», en las mismas unidades del valor.
  tolerance: number
  // `empresa` si el filtro de mercado no lo cambia.
  scope: 'mercado' | 'empresa'
  // Qué es, en una frase.
  what: string
  // Cómo se calcula con los datos simulados.
  how: string
  // Qué decisión ayuda a tomar.
  decision: string
  // Decimales para los porcentajes; la disponibilidad necesita dos (99,92 %).
  digits?: number
// Cierre de KpiDefinition.
}

// Fichas de todos los KPI, en el orden de las tarjetas.
export const KPI_DEFINITIONS: KpiDefinition[] = [
  // Ingreso recurrente anual.
  { id: 'arr', label: 'ARR (ingreso recurrente anual)', section: 'finanzas', format: 'currency', direction: 'higher', target: 10_000_000, tolerance: 1_000_000, scope: 'mercado', what: 'Lo que factura la empresa en suscripciones en un año al ritmo actual.', how: 'MRR del último mes del período × 12. El MRR es el MRR inicial más nuevo y expansión, menos contracción y churn.', decision: 'Mide el tamaño del negocio frente a la meta anual que se presentó al directorio.' },
  // Crecimiento compuesto del MRR.
  { id: 'mrrGrowth', label: 'Crecimiento mensual del MRR', section: 'finanzas', format: 'percent', direction: 'higher', target: 0.03, tolerance: 0.005, scope: 'mercado', what: 'Cuánto crece el MRR cada mes, en promedio compuesto.', how: '(MRR final ÷ MRR al inicio del período) ^ (1 ÷ meses) − 1.', decision: 'Si baja de la meta, hay que revisar ventas o retención antes de comprometer más gasto.' },
  // Margen bruto.
  { id: 'grossMargin', label: 'Margen bruto', section: 'finanzas', format: 'percent', direction: 'higher', target: 0.72, tolerance: 0.03, scope: 'mercado', what: 'Qué parte de cada dólar de ingreso queda después de pagar el costo de servir al cliente.', how: '(Ingresos − costo de servir) ÷ ingresos. Ingresos = suscripción + servicios; el costo incluye nube, soporte e implementación.', decision: 'Indica si el precio y el costo de infraestructura permiten escalar.' },
  // Caja.
  { id: 'cash', label: 'Caja disponible', section: 'finanzas', format: 'currency', direction: 'higher', target: null, tolerance: 0, scope: 'empresa', what: 'Dinero en bancos al cierre del período.', how: 'Caja inicial + ingresos + inversión recibida − todos los gastos, mes a mes.', decision: 'Junto con el burn, define cuándo hay que levantar capital o recortar.' },
  // Burn.
  { id: 'netBurn', label: 'Burn neto mensual', section: 'finanzas', format: 'currency', direction: 'lower', target: 150_000, tolerance: 20_000, scope: 'empresa', what: 'Cuánta caja consume la empresa cada mes.', how: 'Promedio del período de (costo de servir + ventas y marketing + ingeniería + administración − ingresos).', decision: 'Es la palanca directa sobre el runway: contrataciones, campañas y proveedores.' },
  // Runway.
  { id: 'runway', label: 'Runway', section: 'finanzas', format: 'months', direction: 'higher', target: 18, tolerance: 3, scope: 'empresa', what: 'Meses que la empresa puede operar con la caja actual.', how: 'Caja al cierre ÷ burn promedio de los últimos 3 meses. Si no hay burn, la empresa es rentable.', decision: 'Con menos de 18 meses conviene preparar la próxima ronda o ajustar el plan.' },
  // Cumplimiento de meta comercial.
  { id: 'newMrrAttainment', label: 'Cumplimiento de meta de MRR nuevo', section: 'crecimiento', format: 'percent', direction: 'higher', target: 1, tolerance: 0.1, scope: 'mercado', what: 'Qué tanto de la meta de ventas nuevas se logró.', how: 'MRR nuevo del período ÷ meta de MRR nuevo del período.', decision: 'Dice si el plan comercial se está cumpliendo y si la meta es realista.' },
  // Cobertura de pipeline.
  { id: 'pipelineCoverage', label: 'Cobertura del pipeline', section: 'crecimiento', format: 'ratio', direction: 'higher', target: 3, tolerance: 0.4, scope: 'mercado', what: 'Cuántas veces el pipeline abierto cubre la meta del próximo trimestre.', how: 'MRR potencial del pipeline abierto al cierre ÷ (meta mensual de MRR nuevo × 3).', decision: 'Con menos de 3× es probable no llegar a la meta: hay que generar más oportunidades ya.' },
  // CAC.
  { id: 'cac', label: 'CAC', section: 'crecimiento', format: 'currency', direction: 'lower', target: 2_100, tolerance: 200, scope: 'mercado', what: 'Lo que cuesta conseguir un cliente nuevo.', how: 'Gasto de ventas y marketing del período ÷ clientes nuevos del período.', decision: 'Ayuda a decidir en qué mercado y canal invertir el presupuesto comercial.' },
  // LTV/CAC.
  { id: 'ltvCac', label: 'LTV / CAC', section: 'crecimiento', format: 'ratio', direction: 'higher', target: 3, tolerance: 0.5, scope: 'mercado', what: 'Cuántas veces recupera la empresa lo que gastó en conseguir un cliente durante su vida.', how: 'LTV = ingreso promedio por cliente × margen bruto ÷ churn mensual. Luego LTV ÷ CAC.', decision: 'Por encima de 3× conviene acelerar la inversión comercial; por debajo, frenarla.' },
  // Churn.
  { id: 'churn', label: 'Churn mensual de clientes', section: 'crecimiento', format: 'percent', direction: 'lower', target: 0.025, tolerance: 0.004, scope: 'mercado', what: 'Qué porcentaje de clientes cancela cada mes.', how: 'Clientes perdidos del período ÷ suma de clientes al inicio de cada mes.', decision: 'Si sube, el problema está en producto, onboarding o soporte, no en ventas.' },
  // NRR.
  { id: 'nrr', label: 'Retención neta de ingresos (NRR)', section: 'crecimiento', format: 'percent', direction: 'higher', target: 1, tolerance: 0.05, scope: 'mercado', what: 'Cuánto del ingreso de los clientes existentes se conserva en un año, contando ampliaciones.', how: '((MRR inicial + expansión − contracción − churn) ÷ MRR inicial) del período, llevado a 12 meses.', decision: 'Sobre 100 % la base de clientes crece sola; debajo, cada venta tapa un hueco.' },
  // NPS.
  { id: 'nps', label: 'NPS', section: 'crecimiento', format: 'score', direction: 'higher', target: 40, tolerance: 5, scope: 'mercado', what: 'Qué tanto recomiendan los clientes el producto, de −100 a 100.', how: '% de promotores (9 y 10) − % de detractores (0 a 6) en las encuestas del período.', decision: 'Anticipa el churn y orienta las prioridades de producto y servicio.' },
  // Headcount.
  { id: 'headcount', label: 'Personas en la empresa', section: 'personas', format: 'integer', direction: 'neutral', target: null, tolerance: 0, scope: 'empresa', what: 'Colaboradores activos al cierre del período.', how: 'Suma de personas por área en el último mes.', decision: 'Es el mayor costo: cada contratación debe estar en el plan aprobado.' },
  // Rotación.
  { id: 'attrition', label: 'Rotación anualizada', section: 'personas', format: 'percent', direction: 'lower', target: 0.15, tolerance: 0.03, scope: 'empresa', what: 'Qué porcentaje del equipo se iría en un año a este ritmo.', how: 'Salidas del período ÷ personas promedio × (12 ÷ meses).', decision: 'Una rotación alta pone en riesgo el roadmap y cuesta contratar de nuevo.' },
  // SLA.
  { id: 'sla', label: 'Tickets dentro del SLA', section: 'personas', format: 'percent', direction: 'higher', target: 0.95, tolerance: 0.015, scope: 'mercado', what: 'Qué porcentaje de pedidos de soporte se resolvió en el plazo comprometido.', how: 'Tickets resueltos en plazo ÷ tickets recibidos en el período.', decision: 'Mide si soporte da abasto; si baja, hay que reforzar el equipo o el autoservicio.' },
  // Uptime.
  { id: 'uptime', label: 'Disponibilidad de la plataforma', section: 'personas', format: 'percent', direction: 'higher', target: 0.999, tolerance: 0.0005, scope: 'empresa', what: 'Qué porcentaje del tiempo la plataforma estuvo funcionando.', how: 'Promedio de la disponibilidad mensual medida por el monitoreo.', decision: 'Bajo 99,9 % se incumple el contrato con clientes grandes y aumentan los reclamos.', digits: 2 },
// Cierre de la lista.
]

// Busca una ficha por su identificador; las fichas existen todas, por eso no devuelve undefined.
export function getDefinition(id: KpiId): KpiDefinition {
  // find recorre la lista hasta dar con el id.
  const definition = KPI_DEFINITIONS.find((item) => item.id === id)
  // Si falta una ficha es un error de programación, no de datos.
  if (!definition) throw new Error(`Falta la ficha del KPI ${id}`)
  // Devuelve la ficha encontrada.
  return definition
// Cierre de getDefinition.
}

// Títulos visibles de cada sección.
export const SECTION_TITLES: Record<KpiSection, string> = {
  // Dinero.
  finanzas: 'Finanzas',
  // Clientes y ventas.
  crecimiento: 'Crecimiento y clientes',
  // Equipo y operación.
  personas: 'Personas y operación',
// Cierre de los títulos.
}
