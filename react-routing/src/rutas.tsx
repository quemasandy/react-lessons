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
// Loaders: cargan datos antes de pintar.
import { cargarLibro, cargarLibros } from './loaders'
// Actions: reciben los envíos de formularios.
import { crearLibroAction } from './actions'

// La tabla de rutas: un árbol con componentes, loaders y actions.
export const rutas: RouteObject[] = [
  {
    // Ruta padre: su componente es el layout y sus hijas se pintan en su <Outlet />.
    path: '/',
    // Componente que envuelve a todas las hijas.
    Component: LayoutPrincipal,
    // Rutas hijas: sus `path` son relativos al padre (sin "/" al principio).
    children: [
      // Ruta índice: se pinta cuando la URL es exactamente "/".
      { index: true, Component: Inicio },
      // "/acerca".
      { path: 'acerca', Component: AcercaDe },
      {
        // "/libros": ruta padre anidada.
        path: 'libros',
        // PASO 4 · loader: se ejecuta antes de pintar LayoutLibros (y otra vez si cambia "?q=").
        loader: cargarLibros,
        // Su layout se pinta dentro del Outlet de LayoutPrincipal.
        Component: LayoutLibros,
        // Hijas de "/libros".
        children: [
          // "/libros" exacto.
          { index: true, Component: LibrosInicio },
          // PASO 4 · Ruta con action: <Form method="post"> dentro de NuevoLibro llama a crearLibroAction.
          { path: 'nuevo', action: crearLibroAction, Component: NuevoLibro },
          // "/libros/:libroId", con su propio loader. Padre e hija cargan en paralelo.
          { path: ':libroId', loader: cargarLibro, Component: LibroDetalle },
        ],
      },
    ],
  },
]
