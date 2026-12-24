// screen busca elementos en lo que se pintó.
import { screen } from '@testing-library/react'
// vi permite silenciar console.error; beforeEach corre antes de cada prueba.
import { beforeEach, describe, expect, it, vi } from 'vitest'
// Ayudante que pinta la app en una URL concreta.
import { renderizarRuta } from './renderizarRuta'

// Pruebas del paso 5: errores y 404.
describe('Paso 5 · errores y página 404', () => {
  // React Router avisa por consola de los errores capturados; aquí son esperados.
  beforeEach(() => {
    // Silencia esos avisos para que la salida de las pruebas se lea bien.
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  // El loader lanza un 404 y lo atrapa el ErrorBoundary de la ruta hija.
  it('"/libros/99" muestra el 404 del libro y mantiene la lista', async () => {
    // Abre un libro que no existe.
    renderizarRuta('/libros/99')
    // Se ve el mensaje del ErrorBoundary del detalle.
    expect(await screen.findByText(/404 · No hay ningún libro con id «99»/)).toBeInTheDocument()
    // La lista del layout sigue ahí.
    expect(screen.getByRole('link', { name: 'Rayuela' })).toBeInTheDocument()
  })

  // Una URL desconocida cae en la ruta "*".
  it('una URL desconocida muestra la página 404 con el menú', async () => {
    // Abre una URL inventada.
    renderizarRuta('/no-existe')
    // Se ve la página 404.
    expect(await screen.findByRole('heading', { name: /Página no encontrada/ })).toBeInTheDocument()
    // Y el menú del layout.
    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })

  // Un Error inesperado lo atrapa el ErrorBoundary de la ruta sin path.
  it('un loader que falla muestra PaginaError sin perder el menú', async () => {
    // Abre la ruta que falla a propósito.
    renderizarRuta('/error-de-prueba')
    // Se ve el título del error general.
    expect(await screen.findByRole('heading', { name: 'Algo salió mal' })).toBeInTheDocument()
    // Con el mensaje del Error.
    expect(screen.getByText(/intencionado/)).toBeInTheDocument()
    // Y el menú sigue visible.
    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })
})
