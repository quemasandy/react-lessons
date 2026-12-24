// screen busca elementos en lo que se pintó.
import { screen } from '@testing-library/react'
// userEvent simula clics y teclado como un usuario real.
import userEvent from '@testing-library/user-event'
// Funciones de Vitest para definir y comprobar pruebas.
import { describe, expect, it } from 'vitest'
// Ayudante que pinta la app en una URL concreta.
import { renderizarRuta } from './renderizarRuta'
// Para preparar una sesión ya iniciada.
import { iniciarSesion } from '../datos/sesion'

// Pruebas del paso 6: redirecciones y rutas protegidas.
describe('Paso 6 · redirecciones y rutas protegidas', () => {
  // Redirección por loader.
  it('"/books/2" redirige a "/libros/2"', async () => {
    // Abre la URL antigua.
    const router = renderizarRuta('/books/2')
    // Se ve el libro.
    expect(await screen.findByRole('heading', { name: 'Rayuela' })).toBeInTheDocument()
    // Y la URL es la nueva.
    expect(router.state.location.pathname).toBe('/libros/2')
  })

  // Redirección con componente.
  it('<Navigate> en "/acerca?ir=inicio" lleva a "/"', async () => {
    // Abre la página con el parámetro.
    const router = renderizarRuta('/acerca?ir=inicio')
    // Se ve el inicio.
    expect(await screen.findByRole('heading', { name: 'Biblioteca' })).toBeInTheDocument()
    // La URL es "/".
    expect(router.state.location.pathname).toBe('/')
  })

  // Sin sesión, el middleware manda al login recordando el destino.
  it('sin sesión, "/admin" redirige a "/login?redirigirA=%2Fadmin"', async () => {
    // Abre la ruta protegida.
    const router = renderizarRuta('/admin')
    // Se ve el login.
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    // La URL guarda a dónde volver.
    expect(router.state.location.pathname + router.state.location.search).toBe('/login?redirigirA=%2Fadmin')
  })

  // Al entrar, vuelve al destino y el menú cambia.
  it('al entrar vuelve a "/admin" y el menú muestra «Salir»', async () => {
    // Abre la ruta protegida sin sesión.
    const router = renderizarRuta('/admin')
    // Escribe un nombre en el login.
    await userEvent.type(await screen.findByLabelText('Nombre'), 'Andy')
    // Envía el formulario.
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    // Llega al panel protegido.
    expect(await screen.findByText(/Hola, Andy/)).toBeInTheDocument()
    // La URL es la que quería.
    expect(router.state.location.pathname).toBe('/admin')
    // El loader de la raíz se volvió a ejecutar: el menú ofrece salir.
    expect(screen.getByRole('button', { name: 'Salir (Andy)' })).toBeInTheDocument()
  })

  // Al salir, la ruta deja de estar accesible.
  it('«Salir» cierra la sesión y "/admin" vuelve a pedir login', async () => {
    // Prepara una sesión ya iniciada.
    iniciarSesion('Andy')
    // Abre el panel.
    const router = renderizarRuta('/admin')
    // Pulsa Salir.
    await userEvent.click(await screen.findByRole('button', { name: 'Salir (Andy)' }))
    // Vuelve al inicio con el enlace «Entrar».
    expect(await screen.findByRole('link', { name: 'Entrar' })).toBeInTheDocument()
    // Intenta ir al panel otra vez.
    await userEvent.click(screen.getByRole('link', { name: 'Admin' }))
    // El middleware lo manda al login.
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    // Con el destino en la URL.
    expect(router.state.location.pathname).toBe('/login')
  })

  // Un destino externo se ignora.
  it('el login ignora destinos externos como "//otro-sitio"', async () => {
    // Abre el login con un destino malicioso.
    const router = renderizarRuta('/login?redirigirA=//otro-sitio.com')
    // Escribe un nombre.
    await userEvent.type(await screen.findByLabelText('Nombre'), 'Andy')
    // Envía.
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    // Termina en "/admin", no fuera de la app.
    expect(await screen.findByText(/Hola, Andy/)).toBeInTheDocument()
    // URL interna.
    expect(router.state.location.pathname).toBe('/admin')
  })
})
