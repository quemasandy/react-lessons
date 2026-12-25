// Utilidades de Vitest.
import { describe, expect, it } from 'vitest'
// Función a probar.
import { cn } from './cn'

// Pruebas de la unión de clases.
describe('cn', () => {
  // La clase posterior gana cuando chocan nuestros colores semánticos.
  it('resuelve conflictos entre colores semánticos', () => {
    // bg-danger sustituye a bg-accent.
    expect(cn('bg-accent text-on-accent', 'bg-danger')).toBe('text-on-accent bg-danger')
  // Cierre de la prueba.
  })
  // También con radios semánticos.
  it('resuelve conflictos entre radios semánticos', () => {
    // rounded-surface sustituye a rounded-control.
    expect(cn('rounded-control', 'rounded-surface')).toBe('rounded-surface')
  // Cierre de la prueba.
  })
  // Ignora valores falsos.
  it('acepta condiciones', () => {
    // Condición que en la prueba es falsa, como `estaOculto` en un componente real.
    const oculto = Math.random() > 2
    // La clase condicional y undefined desaparecen.
    expect(cn('px-2', oculto && 'hidden', undefined)).toBe('px-2')
  // Cierre de la prueba.
  })
// Cierre de describe.
})
