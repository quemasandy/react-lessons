// screen busca elementos en lo que se pintó.
import { screen } from '@testing-library/react'
// userEvent simula clics como un usuario real.
import userEvent from '@testing-library/user-event'
// Funciones de Vitest para definir y comprobar pruebas.
import { describe, expect, it } from 'vitest'
// Ayudante que pinta la app en una URL concreta.
import { renderizarRuta } from './renderizarRuta'

// Pruebas del paso 2: layouts, rutas anidadas y NavLink.
describe('Paso 2 · layouts y rutas anidadas', () => {
  // El layout principal pinta el menú en cualquier página.
  it('el menú del layout aparece en todas las rutas', async () => {
    // Abre la app en "/acerca".
    renderizarRuta('/acerca')
    // El menú está presente aunque AcercaDe ya no lo incluya.
    expect(await screen.findByRole('navigation')).toBeInTheDocument()
    // Y la página hija también se ve.
    expect(screen.getByRole('heading', { name: 'Acerca de' })).toBeInTheDocument()
  })

  // Dos niveles de layout a la vez.
  it('"/libros" pinta LayoutPrincipal, LayoutLibros y su ruta índice', async () => {
    // Abre la app en "/libros".
    renderizarRuta('/libros')
    // Cabecera del layout anidado (findBy espera: desde el paso 4 hay un loader antes de pintar).
    expect(await screen.findByRole('heading', { name: 'Libros' })).toBeInTheDocument()
    // Contenido de la ruta índice dentro del Outlet de LayoutLibros.
    expect(screen.getByText(/Elige un libro/)).toBeInTheDocument()
  })

  // NavLink marca el enlace activo.
  it('NavLink marca como activo el enlace de la ruta actual', async () => {
    // Abre la app en "/".
    renderizarRuta('/')
    // En "/", Inicio está activo.
    expect(await screen.findByRole('link', { name: 'Inicio' })).toHaveClass('active')
    // Navega a Libros.
    await userEvent.click(screen.getByRole('link', { name: 'Libros' }))
    // Ahora Libros está activo...
    expect(screen.getByRole('link', { name: 'Libros' })).toHaveClass('active')
    // ...e Inicio ya no, gracias a `end`.
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveClass('active')
  })
})
