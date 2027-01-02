# Mapa de verificación de platzi-host

Fuente de referencia para verificar lo que ve el usuario. Lee este índice y luego el archivo de la función.

## Precondiciones base

- Sesión propia iniciada con `verify launch`, y `$v doctor` sale con 0.
- `v=.claude/skills/verify-platzi-host/scripts/verify`, desde la raíz del repositorio.
- Página recién cargada: seis tarjetas, sin búsqueda, sin filtro y sin favoritos; 1280x900 y tema claro. `$v reset` vuelve a este estado.

## Convenciones

- Cada receta parte del estado base: ejecuta `$v reset` antes de empezar. `reload` no basta, porque conserva los favoritos.
- Los datos esperados son los de `public/properties.json`.
- Copia los comandos tal cual; los nombres distinguen mayúsculas.
- Para ir en paralelo, usa una sesión por función.

## Pruebas y omisiones

- Guarda un snapshot y una captura del resultado.
- Indica la función y la vía de entrada (ratón o teclado) de cada prueba.
- Si una vía no se puede probar, informa del comando y el motivo. No la sustituyas por otra.

## Formato de cada función

Un H1, un párrafo y cuatro H2 en este orden: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify` y `Gotchas`.

## Funciones

- [Listado de alojamientos](./listing.md): tarjetas, carga y error.
- [Búsqueda por ciudad](./city-search.md): envío, coincidencias, mensaje sin resultados y borrado.
- [Filtro de disponibilidad](./availability-filter.md): alternar, y combinarlo con la búsqueda.
- [Favoritos](./favorites.md): marcar, desmarcar, total y persistencia.

## Fuera del mapa

- HMR: probarlo exige editar el código del usuario y afectaría a su servidor abierto.
- Estilos y diseño adaptable: `src/index.css` da estilo a la cabecera, la portada y una cuadrícula de tarjetas adaptable, pero todavía no hay recetas. Si cambian, añade un archivo; `style`, `overflow` y `viewport` ya sirven para probarlos. No hay tema oscuro.
