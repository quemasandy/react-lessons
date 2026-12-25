// API de pruebas de Vitest.
import { describe, expect, it } from 'vitest'
// Funciones que se prueban.
import { formatDelta, formatKpiValue, formatTarget } from './formatKpi'

// Pruebas de formato.
describe('formatKpiValue', () => {
  // Sin valor.
  it('muestra una raya cuando no hay valor', () => {
    // null se lee «no disponible».
    expect(formatKpiValue('churn', null)).toBe('—')
  // Cierre de la prueba.
  })

  // Runway infinito.
  it('muestra «Rentable» cuando el runway es infinito', () => {
    // Sin burn no hay fecha límite.
    expect(formatKpiValue('runway', Number.POSITIVE_INFINITY)).toBe('Rentable')
  // Cierre de la prueba.
  })

  // Disponibilidad con dos decimales.
  it('usa dos decimales en la disponibilidad', () => {
    // 99,92 % y no 99,9 %; Intl puede usar un espacio especial antes de %, por eso se comparan solo las cifras.
    expect(formatKpiValue('uptime', 0.9992)).toMatch(/^99,92/)
  // Cierre de la prueba.
  })

  // Meta con signo.
  it('escribe la meta con su sentido', () => {
    // CAC: conviene que baje.
    expect(formatTarget('cac')).toMatch(/^Meta ≤/)
    // NPS: conviene que suba.
    expect(formatTarget('nps')).toBe('Meta ≥ 40')
  // Cierre de la prueba.
  })
// Cierre del grupo.
})

// Pruebas del cambio frente al período anterior.
describe('formatDelta', () => {
  // Bajar el churn es bueno.
  it('pinta como bueno un churn que baja', () => {
    // De 3 % a 2,5 %.
    const delta = formatDelta('churn', 0.025, 0.03)
    // Medio punto menos, en tono bueno y flecha hacia abajo.
    expect(delta).toEqual({ text: '−0,5 pp', tone: 'good', direction: 'down' })
  // Cierre de la prueba.
  })

  // Subir el CAC es malo.
  it('pinta como malo un CAC que sube', () => {
    // De 2 000 a 2 200: +10 %.
    const delta = formatDelta('cac', 2_200, 2_000)
    // Tono malo.
    expect(delta?.tone).toBe('bad')
    // Cambio relativo.
    expect(delta?.text).toMatch(/^\+10,0/)
  // Cierre de la prueba.
  })

  // Sin período anterior.
  it('no compara sin valor anterior', () => {
    // Sin dato previo no hay cambio.
    expect(formatDelta('arr', 1_000, null)).toBeNull()
  // Cierre de la prueba.
  })
// Cierre del grupo.
})
