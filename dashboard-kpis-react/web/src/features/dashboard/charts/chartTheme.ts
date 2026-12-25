// Tipo de código de mercado.
import type { MarketCode } from '../../../data/types'

// Color fijo de cada mercado: el color sigue al mercado aunque el filtro oculte a otros.
export const MARKET_COLORS: Record<MarketCode, string> = {
  // Ecuador: posición 1 de la paleta categórica.
  EC: 'var(--series-1)',
  // Colombia: posición 2.
  CO: 'var(--series-2)',
  // Perú: posición 3.
  PE: 'var(--series-3)',
  // México: posición 4.
  MX: 'var(--series-4)',
// Cierre de los colores.
}

// Props comunes de los ejes: líneas finas y texto secundario.
export const AXIS_PROPS = {
  // Color de la línea del eje.
  stroke: 'var(--axis)',
  // Estilo del texto de las marcas.
  tick: { fill: 'var(--text-secondary)', fontSize: 12 },
  // Sin rayitas en cada marca.
  tickLine: false,
// Cierre de las props de eje.
} as const

// Props de la cuadrícula: solo líneas horizontales, finas y continuas.
export const GRID_PROPS = {
  // Color de las líneas.
  stroke: 'var(--grid)',
  // Sin líneas verticales.
  vertical: false,
// Cierre de la cuadrícula.
} as const

// Props de una línea de referencia (meta): discontinua y en color de texto secundario.
export const REFERENCE_PROPS = {
  // Color.
  stroke: 'var(--text-secondary)',
  // Guiones de 6 y espacios de 4.
  strokeDasharray: '6 4',
  // Grosor.
  strokeWidth: 1.5,
// Cierre de la referencia.
} as const

// Texto de la etiqueta de una línea de referencia.
export function referenceLabel(text: string) {
  // Posición al final de la línea, por encima.
  return { value: text, position: 'insideTopRight' as const, fill: 'var(--text-secondary)', fontSize: 12 }
// Cierre de referenceLabel.
}

// Alto de todos los gráficos, incluido el eje X para que no aparezca una barra de desplazamiento.
export const CHART_HEIGHT = 260
