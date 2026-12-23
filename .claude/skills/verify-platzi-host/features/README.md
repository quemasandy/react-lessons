# Mapa de verificación de platzi-host

Fuente de referencia para verificar lo que ve el usuario. Lee este índice y luego el archivo de la función.

## Precondiciones base

- Sesión propia iniciada con `verify launch`, y `$v doctor` sale con 0.
- `v=.claude/skills/verify-platzi-host/scripts/verify`, desde la raíz del repositorio.
- Página recién cargada: contador en 0, 1280x900, tema claro.

## Convenciones

- Cada receta parte del estado base. Tras cambiar algo, usa `$v reload`, `$v viewport --width 1280 --height 900` y `$v scheme --value light`.
- Copia los comandos tal cual; los nombres distinguen mayúsculas.
- Para ir en paralelo, usa una sesión por función.

## Pruebas y omisiones

- Guarda un snapshot y una captura del resultado.
- Indica la función y la vía de entrada (ratón o teclado) de cada prueba.
- Si una vía no se puede probar, informa del comando y el motivo. No la sustituyas por otra.

## Formato de cada función

Un H1, un párrafo y cuatro H2 en este orden: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify` y `Gotchas`.

## Funciones

- [Contador](./counter.md): incremento con ratón y teclado, y reinicio al recargar.
- [Enlaces externos](./external-links.md): los seis enlaces de documentación y comunidad.
- [Tema y diseño adaptable](./theme-and-layout.md): modo oscuro y pantallas estrechas.

## Fuera del mapa

- HMR (`Edit src/App.jsx and save`): probarlo exige editar el código del usuario y afectaría a su servidor abierto.
