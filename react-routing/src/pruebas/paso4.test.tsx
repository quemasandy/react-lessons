// screen busca elementos; findBy... espera a que aparezcan (los loaders son asíncronos).
import { screen } from '@testing-library/react'
// userEvent simula clics y teclado como un usuario real.
import userEvent from '@testing-library/user-event'
// Funciones de Vitest para definir y comprobar pruebas.
import { describe, expect, it } from 'vitest'
// Ayudante que pinta la app en una URL concreta.
import { renderizarRuta } from './renderizarRuta'

// Pruebas del paso 4: loaders y actions.
describe('Paso 4 · loaders y actions', () => {
  // El loader de la hija recibe params.
  it('el loader de ":libroId" carga el libro antes de pintar', async () => {
    // Abre el detalle del libro 3.
    renderizarRuta('/libros/3')
    // Esperamos a que el loader termine y se pinte el libro.
    expect(await screen.findByRole('heading', { name: 'Huasipungo' })).toBeInTheDocument()
  })

  // El Form GET cambia "?q=" y vuelve a llamar al loader.
  it('el buscador con <Form method="get"> filtra mediante el loader', async () => {
    // Abre la lista.
    const router = renderizarRuta('/libros')
    // Espera al buscador.
    const buscador = await screen.findByRole('searchbox')
    // Escribe "icaza".
    await userEvent.type(buscador, 'icaza')
    // Pulsa Buscar.
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    // Espera a que solo quede Huasipungo.
    expect(await screen.findByRole('link', { name: 'Huasipungo' })).toBeInTheDocument()
    // Rayuela ya no está.
    expect(screen.queryByRole('link', { name: 'Rayuela' })).not.toBeInTheDocument()
    // La URL lleva la búsqueda.
    expect(router.state.location.search).toBe('?q=icaza')
  })

  // La action valida y devuelve errores.
  it('la action devuelve errores si faltan campos', async () => {
    // Abre el formulario.
    renderizarRuta('/libros/nuevo')
    // Envía sin rellenar.
    await userEvent.click(await screen.findByRole('button', { name: 'Guardar' }))
    // Aparecen los errores devueltos por la action.
    expect(await screen.findByText('Escribe un título.')).toBeInTheDocument()
  })

  // La action crea, redirige y los loaders se vuelven a ejecutar.
  it('la action crea el libro, redirige a su detalle y la lista se actualiza', async () => {
    // Abre el formulario.
    const router = renderizarRuta('/libros/nuevo')
    // Rellena el título.
    await userEvent.type(await screen.findByLabelText('Título'), 'Pedro Páramo')
    // Rellena el autor.
    await userEvent.type(screen.getByLabelText('Autor'), 'Juan Rulfo')
    // Rellena el año.
    await userEvent.type(screen.getByLabelText('Año'), '1955')
    // Envía.
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    // Se pinta el detalle del libro nuevo.
    expect(await screen.findByRole('heading', { name: 'Pedro Páramo' })).toBeInTheDocument()
    // La URL es la del libro nuevo.
    expect(router.state.location.pathname).toMatch(/^\/libros\/\d+$/)
    // Y la lista del layout ya lo incluye, porque su loader se volvió a ejecutar.
    expect(screen.getByRole('link', { name: 'Pedro Páramo' })).toBeInTheDocument()
  })
})
