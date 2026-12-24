// Añade comparaciones del DOM como toBeInTheDocument() a expect de Vitest.
import '@testing-library/jest-dom/vitest'
// Ganchos de Vitest y función que desmonta lo renderizado.
import { afterEach, vi } from 'vitest'
// Desmonta los componentes de cada prueba.
import { cleanup } from '@testing-library/react'

// Después de cada prueba, deja el entorno limpio.
afterEach(() => {
  // Quita del documento lo que renderizó la prueba.
  cleanup()
  // Restaura las funciones globales sustituidas, como fetch.
  vi.unstubAllGlobals()
  // Borra las llamadas registradas de los mocks.
  vi.clearAllMocks()
// Cierre de afterEach.
})
