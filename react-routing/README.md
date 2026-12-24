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
