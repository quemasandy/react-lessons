// RouteObject es el tipo de cada entrada de la tabla de rutas.
import type { RouteObject } from 'react-router'
// Layout con el menú y el pie comunes.
import LayoutPrincipal from './layouts/LayoutPrincipal'
// Layout de la sección de libros.
import LayoutLibros from './layouts/LayoutLibros'
// Página que se muestra en "/".
import Inicio from './paginas/Inicio'
// Página que se muestra en "/acerca".
import AcercaDe from './paginas/AcercaDe'
// Página índice de "/libros".
import LibrosInicio from './paginas/LibrosInicio'
// Detalle de un libro.
import LibroDetalle from './paginas/LibroDetalle'
// Formulario de alta.
import NuevoLibro from './paginas/NuevoLibro'
// Pantalla de error general.
import PaginaError from './paginas/PaginaError'
// Error del detalle de un libro.
import ErrorLibro from './paginas/ErrorLibro'
// Página 404 para URLs desconocidas.
import NoEncontrada from './paginas/NoEncontrada'
// Página de login simulado.
import Login from './paginas/Login'
// Página protegida.
import Admin from './paginas/Admin'
// Loaders: cargan datos antes de pintar (o redirigen).
import {
  // Loader protegido de "/admin".
  cargarAdmin,
  // Loader que falla a propósito.
  cargarErrorDePrueba,
  // Loader del detalle.
  cargarLibro,
  // Loader de la lista.
  cargarLibros,
  // Loader de "/login".
  cargarLogin,
  // Loader de la raíz.
  cargarSesion,
  // Redirección de URLs antiguas.
  redirigirBooks,
} from './loaders'
// Actions: reciben los envíos de formularios.
import { crearLibroAction, loginAction, logoutAction } from './actions'
// Middleware que exige sesión.
import { exigirSesion } from './middleware'

// La tabla de rutas: un árbol con componentes, loaders y actions.
export const rutas: RouteObject[] = [
  {
    // Ruta padre: su componente es el layout y sus hijas se pintan en su <Outlet />.
    path: '/',
    // PASO 6 · Loader de la raíz: el menú necesita saber si hay sesión.
    loader: cargarSesion,
    // Lo que se ve mientras corre el primer loader al abrir la app.
    HydrateFallback: () => <p>Cargando…</p>,
    // Componente que envuelve a todas las hijas.
    Component: LayoutPrincipal,
    // PASO 5 · Último recurso: si falla el propio layout, se pinta esto en su lugar (sin menú).
    ErrorBoundary: PaginaError,
    // Rutas hijas: sus `path` son relativos al padre (sin "/" al principio).
    children: [
      {
        // PASO 5 · Ruta sin `path` ni Component: solo agrupa a sus hijas y les pone un ErrorBoundary.
        // Un error en cualquiera de ellas se pinta DENTRO del Outlet del layout, así el menú se mantiene.
        ErrorBoundary: PaginaError,
        // Las páginas de la app.
        children: [
          // Ruta índice: se pinta cuando la URL es exactamente "/".
          { index: true, Component: Inicio },
          // "/acerca".
          { path: 'acerca', Component: AcercaDe },
          {
            // "/libros": ruta padre anidada.
            path: 'libros',
            // loader: se ejecuta antes de pintar LayoutLibros (y otra vez si cambia "?q=").
            loader: cargarLibros,
            // Su layout se pinta dentro del Outlet de LayoutPrincipal.
            Component: LayoutLibros,
            // Hijas de "/libros".
            children: [
              // "/libros" exacto.
              { index: true, Component: LibrosInicio },
              // Ruta con action: <Form method="post"> dentro de NuevoLibro llama a crearLibroAction.
              { path: 'nuevo', action: crearLibroAction, Component: NuevoLibro },
              {
                // "/libros/:libroId", con su propio loader. Padre e hija cargan en paralelo.
                path: ':libroId',
                // Carga el libro o lanza un 404.
                loader: cargarLibro,
                // Ficha del libro.
                Component: LibroDetalle,
                // PASO 5 · El error más cercano gana: un 404 aquí se pinta en el Outlet de LayoutLibros.
                ErrorBoundary: ErrorLibro,
              },
            ],
          },
          // PASO 5 · Ruta cuyo loader siempre falla, para ver PaginaError con el menú visible.
          { path: 'error-de-prueba', loader: cargarErrorDePrueba },
          // PASO 6 · Redirecciones por loader: las URLs antiguas en inglés llevan a las nuevas.
          { path: 'books', loader: redirigirBooks },
          // Igual, conservando el id.
          { path: 'books/:libroId', loader: redirigirBooks },
          // PASO 6 · Login simulado: el loader redirige si ya entraste; la action inicia la sesión.
          { path: 'login', loader: cargarLogin, action: loginAction, Component: Login },
          // PASO 6 · Ruta solo con action: recibe el POST de «Salir».
          { path: 'logout', action: logoutAction },
          {
            // PASO 6 · Grupo protegido: ruta sin path cuyo middleware vigila a todas sus hijas.
            middleware: [exigirSesion],
            // Rutas que exigen sesión (añade aquí más páginas privadas).
            children: [
              // "/admin": su loader solo corre si el middleware no redirigió.
              { path: 'admin', loader: cargarAdmin, Component: Admin },
            ],
          },
          // PASO 5 · Comodín: coincide con cualquier URL que no coincida con otra ruta.
          { path: '*', Component: NoEncontrada },
        ],
      },
    ],
  },
]
