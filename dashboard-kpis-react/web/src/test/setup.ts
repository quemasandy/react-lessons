// Añade comparaciones del DOM como toBeInTheDocument() a expect de Vitest.
import '@testing-library/jest-dom/vitest'
// Ganchos de Vitest y utilidades de mocks.
import { afterEach, vi } from 'vitest'
// Desmonta los componentes de cada prueba.
import { cleanup } from '@testing-library/react'

// jsdom no trae ResizeObserver; los gráficos de Recharts lo usan para medir su contenedor.
class ResizeObserverStub {
  // Empezar a observar: no hace nada en las pruebas.
  observe() {}
  // Dejar de observar un elemento.
  unobserve() {}
  // Dejar de observar todo.
  disconnect() {}
// Cierre de la clase.
}

// Pone el sustituto en el objeto global para que lo encuentren las bibliotecas.
globalThis.ResizeObserver = ResizeObserverStub

// Después de cada prueba, deja el entorno limpio.
afterEach(() => {
  // Quita del documento lo que renderizó la prueba.
  cleanup()
  // Restaura las funciones globales sustituidas.
  vi.unstubAllGlobals()
  // Borra las llamadas registradas de los mocks.
  vi.clearAllMocks()
// Cierre de afterEach.
})

// Recharts mide su contenedor con el navegador; en jsdom mide 0 y no dibuja nada.
vi.mock('recharts', async (importOriginal) => {
  // Módulo real de Recharts.
  const actual = await importOriginal<typeof import('recharts')>()
  // Utilidad de React para copiar un elemento con props nuevas.
  const { cloneElement, isValidElement } = await import('react')
  // Devuelve todo igual salvo el contenedor, que pasa un tamaño fijo al gráfico.
  return {
    // Resto de piezas reales.
    ...actual,
    // Contenedor de prueba de 800 × 260 px.
    ResponsiveContainer: ({ children }: { children: unknown }) => (isValidElement<{ width?: number; height?: number }>(children) ? cloneElement(children, { width: 800, height: 260 }) : null),
  // Cierre del módulo sustituto.
  }
// Cierre del mock.
})
