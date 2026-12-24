// Añade a `expect` comprobaciones del DOM como toBeInTheDocument y toHaveAttribute.
import '@testing-library/jest-dom/vitest'
// cleanup desmonta lo que cada prueba renderizó, para que no se mezclen entre sí.
import { cleanup } from '@testing-library/react'
// afterEach registra código que corre al terminar cada prueba.
import { afterEach } from 'vitest'

// Tras cada prueba, desmonta el árbol de React y vacía el almacenamiento de sesión.
afterEach(() => {
  // Quita del DOM lo que se renderizó.
  cleanup()
  // Borra la sesión simulada (se usa desde el paso 6).
  sessionStorage.clear()
})
