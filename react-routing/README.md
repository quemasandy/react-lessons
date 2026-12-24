# Ejercicio de React Router

Una app pequeña de **biblioteca** (lista de libros, detalle, búsqueda, alta de libros y un área de administración) construida paso a paso para entender cómo funciona el enrutamiento en React con [React Router](https://reactrouter.com) 8 en *modo datos* (`createBrowserRouter`).

Cada paso es un commit en la rama `react-routing`. Puedes leer el código de un paso con `git log --oneline -- react-routing` y `git checkout <commit>`.

## Cómo arrancarlo

```bash
# Entra en la carpeta del ejercicio.
cd react-routing
# Instala las dependencias.
npm install
# Arranca el servidor de desarrollo (abre la dirección que imprime).
npm run dev
# Ejecuta las pruebas de cada paso.
npm test
# Comprueba tipos y genera el build de producción.
npm run build
```

## Paso 0 · Base

Vite + React + TypeScript, con Vitest y Testing Library para probar las rutas. Todavía no hay router: `src/main.tsx` solo pinta un título.

## Paso 1 · Rutas básicas y enlaces

**Qué aprendes:** que una ruta es solo "URL → componente", y que `<Link>` cambia la URL sin recargar la página.

- `src/rutas.tsx` tiene la **tabla de rutas**: una lista de objetos `{ path, Component }`.
- `src/main.tsx` crea el router **una sola vez** con `createBrowserRouter(rutas)` y lo pasa a `<RouterProvider>`. Desde ese momento, la URL decide qué se pinta.
- `<Link to="/acerca">` (en `src/componentes/Menu.tsx`) navega sin recargar: React Router actualiza el historial del navegador y vuelve a pintar.
- `useNavigate()` (en `src/paginas/AcercaDe.tsx`) hace lo mismo desde código, por ejemplo al pulsar un botón o al terminar algo.
- El `<a href="/">` normal de esa página sirve de contraste: llega al mismo sitio, pero recarga todo.

**Pruébalo:** abre la pestaña *Red* de las herramientas del navegador, pulsa «Acerca de» y luego el `<a>` normal. Con el `Link` no se pide un documento nuevo; con el `<a>`, sí. Escribe `/acerca` a mano en la barra de direcciones: también funciona, porque Vite devuelve `index.html` para cualquier ruta y el router decide.

**Fíjate:** cada página repite `<Menu />`. Si tuvieras 20 páginas, lo repetirías 20 veces. Eso lo resuelve el paso 2.

## Paso 2 · Layouts y rutas anidadas con `<Outlet>`

**Qué aprendes:** que las rutas forman un **árbol**. Un padre pinta lo común (menú, cabecera) y deja un hueco, `<Outlet />`, donde va la hija que coincide con la URL.

- En `src/rutas.tsx`, la ruta `/` ahora tiene `Component: LayoutPrincipal` y `children`. Los `path` de las hijas son **relativos** al padre: `acerca` se convierte en `/acerca`.
- `src/layouts/LayoutPrincipal.tsx` pinta el menú, un `<Outlet />` y un pie con la URL actual (`useLocation()`). Las páginas ya no repiten `<Menu />`.
- `{ index: true }` es la **ruta índice**: la hija que se pinta cuando la URL es exactamente la del padre (`/` → `Inicio`, `/libros` → `LibrosInicio`).
- `/libros` es un segundo nivel: `LayoutLibros` se pinta dentro del Outlet de `LayoutPrincipal`, y su propio Outlet pinta la hija. Para `/libros` React Router "apila" tres componentes: `LayoutPrincipal > LayoutLibros > LibrosInicio`.
- `<NavLink>` es un `Link` que añade la clase `active` cuando su ruta coincide. `end` en el de Inicio evita que `/` esté activo en todas partes, porque todas las URLs empiezan por `/`.

**Pruébalo:** navega entre Inicio, Libros y Acerca de. El menú y el pie no se vuelven a montar; solo cambia lo de en medio, y el enlace activo se pone en negrita. Quita `end` del NavLink de Inicio y verás que queda activo siempre.

## Paso 3 · Parámetros dinámicos y *search params*

**Qué aprendes:** dos formas de meter datos en la URL. Un **segmento dinámico** (`/libros/:libroId`) identifica *qué* recurso ver; los **search params** (`?q=borges`) describen *cómo* verlo (filtros, orden, página).

- En `src/rutas.tsx`, `{ path: ':libroId' }` acepta cualquier valor en esa posición. `src/paginas/LibroDetalle.tsx` lo lee con `useParams()`: para `/libros/2` devuelve `{ libroId: '2' }`. Ojo: siempre es texto.
- `src/layouts/LayoutLibros.tsx` usa `useSearchParams()`, que funciona como `useState` pero guarda el valor en la URL. Escribir en el buscador cambia `?q=` y la lista se vuelve a calcular.
- `{ replace: true }` en `setSearchParams` sustituye la entrada del historial en vez de añadir una por cada letra; así «Atrás» no deshace letra a letra.
- Los enlaces de la lista conservan `?q=` (`search: searchParams.toString()`), así que al abrir un libro no pierdes el filtro.
- La lista vive en el layout y el detalle en su Outlet: al cambiar de libro, la lista se queda y solo cambia la ficha. Es el patrón "maestro-detalle".

**Pruébalo:** busca «borges», abre *Ficciones* y copia la URL en otra pestaña: llegas a la misma pantalla con el mismo filtro. Eso no pasaría si la búsqueda estuviera en un `useState`. Prueba también `/libros/99`: por ahora solo sale un texto; en el paso 5 será un 404 de verdad.
