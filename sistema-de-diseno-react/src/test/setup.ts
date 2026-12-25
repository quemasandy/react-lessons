// Añade matchers como toBeInTheDocument() y toHaveAccessibleName().
import '@testing-library/jest-dom/vitest'
// Limpieza del DOM entre pruebas.
import { cleanup } from '@testing-library/react'
// Hook de Vitest que corre tras cada prueba.
import { afterEach } from 'vitest'

// Desmonta lo renderizado para que una prueba no afecte a la siguiente.
afterEach(() => cleanup())

// jsdom no implementa estas APIs del navegador que usan las primitivas de Radix; las simulamos.
// ResizeObserver: lo usa Radix para medir el disparador del Select.
globalThis.ResizeObserver ??= class {
  // Empieza a observar (no hace nada).
  observe() {}
  // Deja de observar.
  unobserve() {}
  // Desconecta.
  disconnect() {}
// Cierre de la clase.
}
// Puntero: Radix Select comprueba capturas de puntero.
Element.prototype.hasPointerCapture ??= () => false
// Liberar la captura del puntero.
Element.prototype.releasePointerCapture ??= () => {}
// Desplazar a la vista: Radix lo usa para la opción resaltada.
Element.prototype.scrollIntoView ??= () => {}
// Canvas: axe-core lo consulta al analizar iconos y jsdom no lo implementa.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
