// Formateadores de números del proyecto.
import { formatCompactCurrency, formatCurrency, formatDecimal, formatInteger } from '../../../shared/format'
// Tipos de KPI.
import type { KpiId, KpiStatus } from '../types'
// Fichas con formato y dirección.
import { getDefinition } from './definitions'

// Porcentaje con los decimales pedidos: 0.9992 → «99,92 %».
function percent(value: number, digits: number): string {
  // Formateador creado al vuelo porque los decimales cambian según el KPI.
  return new Intl.NumberFormat('es-EC', { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
// Cierre de percent.
}

// Texto del valor de un KPI según su formato.
export function formatKpiValue(id: KpiId, value: number | null): string {
  // Sin valor se muestra una raya, que se lee «no disponible».
  if (value === null) return '—'
  // Ficha con el formato.
  const definition = getDefinition(id)
  // Elige el formato.
  switch (definition.format) {
    // Dinero: compacto para montos grandes.
    case 'currency':
      // Desde 100 000 se lee mejor «1,2 M US$».
      return Math.abs(value) >= 100_000 ? formatCompactCurrency(value) : formatCurrency(value)
    // Porcentaje con uno o dos decimales.
    case 'percent':
      // La ficha decide los decimales.
      return percent(value, definition.digits ?? 1)
    // Razón: «3,2×».
    case 'ratio':
      // Un decimal y el signo de multiplicar.
      return `${formatDecimal(value)}×`
    // Meses; infinito significa que no hay burn.
    case 'months':
      // Rentable o la cantidad de meses.
      return Number.isFinite(value) ? `${formatDecimal(value)} meses` : 'Rentable'
    // NPS: entero entre −100 y 100.
    case 'score':
      // Sin decimales.
      return formatInteger(value)
    // Enteros como el número de personas.
    case 'integer':
      // Separador de miles.
      return formatInteger(value)
  // Cierre del switch.
  }
// Cierre de formatKpiValue.
}

// Texto de la meta, por ejemplo «Meta ≥ 3,0×».
export function formatTarget(id: KpiId): string | null {
  // Ficha del KPI.
  const definition = getDefinition(id)
  // Sin meta no hay texto.
  if (definition.target === null) return null
  // Mayor o igual si conviene subir, menor o igual si conviene bajar.
  const sign = definition.direction === 'lower' ? '≤' : '≥'
  // Une el signo con el valor formateado.
  return `Meta ${sign} ${formatKpiValue(id, definition.target)}`
// Cierre de formatTarget.
}

// Si el cambio frente al período anterior es bueno, malo o neutro.
export type DeltaTone = 'good' | 'bad' | 'neutral'

// Cambio frente al período anterior listo para mostrar.
export type Delta = { text: string; tone: DeltaTone; direction: 'up' | 'down' | 'flat' }

// Calcula el texto y el tono del cambio; null si no se puede comparar.
export function formatDelta(id: KpiId, value: number | null, previous: number | null): Delta | null {
  // Hace falta un valor actual y uno anterior, ambos finitos.
  if (value === null || previous === null || !Number.isFinite(value) || !Number.isFinite(previous)) return null
  // Ficha del KPI.
  const definition = getDefinition(id)
  // Diferencia en unidades del KPI.
  const difference = value - previous
  // Hacia dónde se movió.
  const direction = Math.abs(difference) < 1e-9 ? 'flat' : difference > 0 ? 'up' : 'down'
  // Si subir es bueno, subir pinta en verde; si bajar es bueno, al revés.
  const tone: DeltaTone = direction === 'flat' || definition.direction === 'neutral' ? 'neutral' : (direction === 'up') === (definition.direction === 'higher') ? 'good' : 'bad'
  // Signo visible delante del número.
  const sign = difference > 0 ? '+' : difference < 0 ? '−' : ''
  // Valor absoluto del cambio.
  const size = Math.abs(difference)
  // Texto según el formato.
  let text: string
  // Dinero y personas: cambio relativo.
  if (definition.format === 'currency' || definition.format === 'integer') text = previous === 0 ? 'nuevo' : `${sign}${percent(Math.abs(difference / previous), 1)}`
  // Porcentajes: puntos porcentuales, con los mismos decimales que el valor.
  else if (definition.format === 'percent') text = `${sign}${(size * 100).toLocaleString('es-EC', { minimumFractionDigits: definition.digits ?? 1, maximumFractionDigits: definition.digits ?? 1 })} pp`
  // NPS: puntos.
  else if (definition.format === 'score') text = `${sign}${formatInteger(size)} pts`
  // Razones: veces.
  else if (definition.format === 'ratio') text = `${sign}${formatDecimal(size)}×`
  // Meses.
  else text = `${sign}${formatDecimal(size)} meses`
  // Resultado.
  return { text, tone, direction }
// Cierre de formatDelta.
}

// Texto e icono de cada situación; el color nunca va solo.
export const STATUS_LABELS: Record<KpiStatus, { icon: string; label: string }> = {
  // Cumple la meta.
  'en-meta': { icon: '✓', label: 'En meta' },
  // Cerca de la meta.
  riesgo: { icon: '!', label: 'Cerca de la meta' },
  // Lejos de la meta.
  fuera: { icon: '✕', label: 'Fuera de meta' },
  // Sin meta definida.
  'sin-meta': { icon: '·', label: 'Sin meta' },
// Cierre de las etiquetas.
}
