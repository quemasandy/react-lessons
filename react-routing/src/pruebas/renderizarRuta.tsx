// render pinta un componente en el DOM simulado de jsdom.
import { render } from '@testing-library/react'
// createMemoryRouter es un router que guarda la URL en memoria: ideal para pruebas.
import { createMemoryRouter } from 'react-router'
// El mismo proveedor que usa main.tsx.
import { RouterProvider } from 'react-router/dom'
// La tabla de rutas real de la app.
import { rutas } from '../rutas'

// Pinta la app como si el usuario hubiera abierto `url` y devuelve el router para inspeccionarlo.
export function renderizarRuta(url: string) {
  // Router en memoria que arranca en la URL pedida.
  const router = createMemoryRouter(rutas, { initialEntries: [url] })
  // Pinta la app con ese router.
  render(<RouterProvider router={router} />)
  // Devolvemos el router para leer router.state.location en las pruebas.
  return router
}
