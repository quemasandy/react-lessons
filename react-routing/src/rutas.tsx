// RouteObject es el tipo de cada entrada de la tabla de rutas.
import type { RouteObject } from 'react-router'
// Página que se muestra en "/".
import Inicio from './paginas/Inicio'
// Página que se muestra en "/acerca".
import AcercaDe from './paginas/AcercaDe'

// PASO 1 · La tabla de rutas: una lista de objetos que dicen "para esta URL, pinta este componente".
// Se exporta aparte de main.tsx para que las pruebas usen exactamente las mismas rutas.
export const rutas: RouteObject[] = [
  // Cuando la URL es exactamente "/", React Router pinta <Inicio />.
  { path: '/', Component: Inicio },
  // Cuando la URL es "/acerca", pinta <AcercaDe />.
  { path: '/acerca', Component: AcercaDe },
]
