// Dibuja un hook sin componente y permite cambiar sus argumentos.
import { act, renderHook } from '@testing-library/react'
// API de pruebas de Vitest.
import { afterEach, describe, expect, it, vi } from 'vitest'
// Hook que se prueba.
import { useDebouncedValue } from './useDebouncedValue'

// Pruebas del retraso del buscador.
describe('useDebouncedValue', () => {
  // Vuelve a los relojes reales al terminar.
  afterEach(() => {
    // Desactiva los temporizadores falsos.
    vi.useRealTimers()
  // Cierre de afterEach.
  });

  // El valor nuevo solo pasa cuando deja de cambiar.
  it('espera antes de devolver el valor nuevo', () => {
    // Temporizadores falsos: el tiempo avanza solo cuando la prueba lo pide.
    vi.useFakeTimers()
    // Dibuja el hook con «a».
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), { initialProps: { value: 'a' } })
    // Cambia a «ab».
    rerender({ value: 'ab' })
    // Todavía devuelve «a».
    expect(result.current).toBe('a')
    // Avanza 300 ms; `act` deja que React procese el cambio de estado.
    act(() => vi.advanceTimersByTime(300))
    // Ahora devuelve «ab».
    expect(result.current).toBe('ab')
  // Cierre de la prueba.
  });
// Cierre del grupo.
});
