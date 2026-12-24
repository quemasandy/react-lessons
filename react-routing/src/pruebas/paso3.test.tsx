// screen busca elementos en lo que se pintó.
import { screen } from '@testing-library/react'
// userEvent simula clics y teclado como un usuario real.
import userEvent from '@testing-library/user-event'
// Funciones de Vitest para definir y comprobar pruebas.
import { describe, expect, it } from 'vitest'
// Ayudante que pinta la app en una URL concreta.
import { renderizarRuta } from './renderizarRuta'

// Pruebas del paso 3: parámetros dinámicos y search params.
describe('Paso 3 · parámetros dinámicos y search params', () => {
  // ":libroId" se lee con useParams.
  it('"/libros/2" muestra el libro con id 2', async () => {
    // Abre la app directamente en el detalle.
    renderizarRuta('/libros/2')
    // Se ve el título del libro 2 (findBy espera al loader del paso 4).
    expect(await screen.findByRole('heading', { name: 'Rayuela' })).toBeInTheDocument()
  })

  // Pulsar un libro de la lista lleva a su URL.
  it('pulsar un libro de la lista navega a su detalle', async () => {
    // Abre la lista.
    const router = renderizarRuta('/libros')
    // Pulsa un libro.
    await userEvent.click(await screen.findByRole('link', { name: 'Ficciones' }))
    // La URL incluye su id.
    expect(router.state.location.pathname).toBe('/libros/4')
  })

  // La búsqueda vive en la URL (desde el paso 4 la escribe un <Form method="get">; ver paso4.test).
  it('"?q=" en la URL filtra la lista', async () => {
    // Abre la lista ya filtrada por URL.
    renderizarRuta('/libros?q=cortázar')
    // Solo queda Rayuela.
    expect(await screen.findAllByRole('listitem')).toHaveLength(1)
    // Y es la de Cortázar.
    expect(screen.getByRole('link', { name: 'Rayuela' })).toBeInTheDocument()
  })

  // El enlace a un libro conserva la búsqueda.
  it('abrir un libro conserva "?q=" en la URL', async () => {
    // Abre la lista filtrada.
    const router = renderizarRuta('/libros?q=borges')
    // Pulsa el resultado.
    await userEvent.click(await screen.findByRole('link', { name: 'Ficciones' }))
    // El parámetro sigue ahí.
    expect(router.state.location.search).toBe('?q=borges')
  })
})
