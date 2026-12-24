// screen busca elementos en lo que se pintó.
import { screen } from '@testing-library/react'
// userEvent simula clics y teclado como un usuario real.
import userEvent from '@testing-library/user-event'
// describe agrupa pruebas, it define una y expect comprueba.
import { describe, expect, it } from 'vitest'
// Ayudante que pinta la app en una URL concreta.
import { renderizarRuta } from './renderizarRuta'

// Pruebas del paso 1: rutas básicas y enlaces.
describe('Paso 1 · rutas básicas y enlaces', () => {
  // La URL "/" pinta la página de inicio.
  it('"/" muestra Inicio', async () => {
    // Abre la app en "/".
    renderizarRuta('/')
    // Debe verse el título de inicio (findBy espera: desde el paso 6 la raíz tiene un loader).
    expect(await screen.findByRole('heading', { name: 'Biblioteca' })).toBeInTheDocument()
  })

  // Pulsar un Link cambia la URL y la página.
  it('el enlace «Acerca de» navega a "/acerca"', async () => {
    // Abre la app en "/".
    const router = renderizarRuta('/')
    // Pulsa el enlace.
    await userEvent.click(await screen.findByRole('link', { name: 'Acerca de' }))
    // Se ve la nueva página.
    expect(screen.getByRole('heading', { name: 'Acerca de' })).toBeInTheDocument()
    // Y la URL del router cambió.
    expect(router.state.location.pathname).toBe('/acerca')
  })

  // useNavigate navega desde código.
  it('el botón con useNavigate vuelve a "/"', async () => {
    // Abre la app en "/acerca".
    const router = renderizarRuta('/acerca')
    // Pulsa el botón.
    await userEvent.click(await screen.findByRole('button', { name: /useNavigate/ }))
    // La URL vuelve a "/".
    expect(router.state.location.pathname).toBe('/')
  })
})
