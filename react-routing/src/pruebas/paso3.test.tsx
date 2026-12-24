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
  it('"/libros/2" muestra el libro con id 2', () => {
    // Abre la app directamente en el detalle.
    renderizarRuta('/libros/2')
    // Se ve el título del libro 2.
    expect(screen.getByRole('heading', { name: 'Rayuela' })).toBeInTheDocument()
  })

  // Pulsar un libro de la lista lleva a su URL.
  it('pulsar un libro de la lista navega a su detalle', async () => {
    // Abre la lista.
    const router = renderizarRuta('/libros')
    // Pulsa un libro.
    await userEvent.click(screen.getByRole('link', { name: 'Ficciones' }))
    // La URL incluye su id.
    expect(router.state.location.pathname).toBe('/libros/4')
  })

  // La búsqueda vive en la URL.
  it('"?q=" filtra la lista y se puede escribir desde el buscador', async () => {
    // Abre la lista ya filtrada por URL.
    const router = renderizarRuta('/libros?q=cortázar')
    // Solo queda Rayuela.
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    // Borra la búsqueda y escribe otra.
    await userEvent.clear(screen.getByRole('searchbox'))
    // Escribe "borges".
    await userEvent.type(screen.getByRole('searchbox'), 'borges')
    // La URL refleja lo escrito.
    expect(router.state.location.search).toBe('?q=borges')
    // Y la lista muestra a Borges.
    expect(screen.getByRole('link', { name: 'Ficciones' })).toBeInTheDocument()
  })
})
