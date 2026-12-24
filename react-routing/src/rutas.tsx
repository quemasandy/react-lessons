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

// La tabla de rutas: ahora es un árbol, no una lista plana.
export const rutas: RouteObject[] = [
  {
    // PASO 2 · Ruta padre: su componente es el layout y sus hijas se pintan en su <Outlet />.
    path: '/',
    // Componente que envuelve a todas las hijas.
    Component: LayoutPrincipal,
    // Rutas hijas: sus `path` son relativos al padre (sin "/" al principio).
    children: [
      // Ruta índice: se pinta en el Outlet cuando la URL es exactamente la del padre ("/").
      { index: true, Component: Inicio },
      // "/acerca" = "/" del padre + "acerca".
      { path: 'acerca', Component: AcercaDe },
      {
        // "/libros": otra ruta padre, anidada dentro de la principal.
        path: 'libros',
        // Su layout se pinta dentro del Outlet de LayoutPrincipal.
        Component: LayoutLibros,
        // Hijas de "/libros".
        children: [
          // Se pinta en el Outlet de LayoutLibros cuando la URL es exactamente "/libros".
          { index: true, Component: LibrosInicio },
          // PASO 3 · Segmento dinámico: ":libroId" acepta cualquier valor ("/libros/1", "/libros/abc"...).
          { path: ':libroId', Component: LibroDetalle },
        ],
      },
    ],
  },
]
