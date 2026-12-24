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
